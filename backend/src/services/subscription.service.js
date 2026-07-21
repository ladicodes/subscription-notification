const crypto = require("crypto");
const ApiError = require("../utils/ApiError");
const { query } = require("../config/database");
const { buildPagination, metadata } = require("../utils/pagination");
const { daysUntilRenewal } = require("../utils/date");
const { mapSubscription } = require("../utils/rows");

const sortColumns = { createdAt: "created_at", renewalDate: "renewal_date", amount: "amount", name: "name" };

const recurringMonthly = (subscription) => {
  const amount = Number(subscription.amount);
  const map = { weekly: amount * 52 / 12, monthly: amount, quarterly: amount / 3, yearly: amount / 12, custom: amount };
  return map[subscription.billingCycle] || 0;
};

const buildFilter = (userId, queryParams = {}) => {
  const where = ["user_id = $1"];
  const values = [userId];
  const add = (clause, value) => {
    values.push(value);
    where.push(clause.replace("?", `$${values.length}`));
  };
  if (queryParams.status) add("status = ?", queryParams.status);
  if (queryParams.category) add("category = ?", queryParams.category);
  if (queryParams.search) add("name ILIKE ?", `%${queryParams.search}%`);
  if (queryParams.upcomingWithinDays !== undefined) {
    add("renewal_date >= ?", new Date().toISOString());
    const end = new Date();
    end.setUTCDate(end.getUTCDate() + Number(queryParams.upcomingWithinDays));
    add("renewal_date <= ?", end.toISOString());
  }
  return { where: where.join(" AND "), values };
};

const create = async (userId, data) => {
  const result = await query(
    `INSERT INTO subscriptions (id, user_id, name, provider, amount, currency, billing_cycle, renewal_date, category, payment_method, status, notes, reminder_days)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
    [crypto.randomUUID(), userId, data.name, data.provider || "", data.amount, data.currency, data.billingCycle, data.renewalDate, data.category, data.paymentMethod || "", data.status || "active", data.notes || "", JSON.stringify(data.reminderDays || [7, 3, 1, 0])]
  );
  return mapSubscription(result.rows[0]);
};

const list = async (userId, queryParams) => {
  const { page, limit, skip } = buildPagination(queryParams);
  const filter = buildFilter(userId, queryParams);
  const sort = `${sortColumns[queryParams.sortBy]} ${queryParams.sortOrder === "asc" ? "ASC" : "DESC"}`;
  const [items, count] = await Promise.all([
    query(`SELECT * FROM subscriptions WHERE ${filter.where} ORDER BY ${sort} LIMIT $${filter.values.length + 1} OFFSET $${filter.values.length + 2}`, [...filter.values, limit, skip]),
    query(`SELECT COUNT(*) AS count FROM subscriptions WHERE ${filter.where}`, filter.values)
  ]);
  return { items: items.rows.map(mapSubscription), pagination: metadata(page, limit, Number(count.rows[0].count)) };
};

const getById = async (userId, subscriptionId) => {
  const result = await query("SELECT * FROM subscriptions WHERE id = $1 AND user_id = $2", [subscriptionId, userId]);
  const subscription = mapSubscription(result.rows[0]);
  if (!subscription) throw new ApiError(404, "Subscription not found");
  return subscription;
};

const update = async (userId, subscriptionId, data) => {
  const current = await getById(userId, subscriptionId);
  const result = await query(
    `UPDATE subscriptions SET name=$3, provider=$4, amount=$5, currency=$6, billing_cycle=$7, renewal_date=$8, category=$9,
     payment_method=$10, status=$11, notes=$12, reminder_days=$13, updated_at=NOW()
     WHERE id=$1 AND user_id=$2 RETURNING *`,
    [subscriptionId, userId, data.name || current.name, data.provider ?? current.provider, data.amount ?? current.amount, data.currency || current.currency, data.billingCycle || current.billingCycle, data.renewalDate || current.renewalDate, data.category || current.category, data.paymentMethod ?? current.paymentMethod, data.status || current.status, data.notes ?? current.notes, JSON.stringify(data.reminderDays || current.reminderDays)]
  );
  return mapSubscription(result.rows[0]);
};

const remove = async (userId, subscriptionId) => {
  const result = await query("DELETE FROM subscriptions WHERE id = $1 AND user_id = $2", [subscriptionId, userId]);
  if (!result.rowCount) throw new ApiError(404, "Subscription not found");
};

const summary = async (userId, now = new Date()) => {
  const result = await query("SELECT * FROM subscriptions WHERE user_id = $1", [userId]);
  const subscriptions = result.rows.map(mapSubscription);
  const active = subscriptions.filter((item) => item.status === "active");
  const monthlyRecurringTotal = active.reduce((sum, item) => sum + recurringMonthly(item), 0);
  return {
    activeCount: active.length,
    pausedCount: subscriptions.filter((item) => item.status === "paused").length,
    cancelledCount: subscriptions.filter((item) => item.status === "cancelled").length,
    monthlyRecurringTotal,
    yearlyRecurringTotal: monthlyRecurringTotal * 12,
    upcomingRenewals: active.filter((item) => {
      const days = daysUntilRenewal(item.renewalDate, now);
      return days >= 0 && days <= 30;
    })
  };
};

module.exports = { create, list, getById, update, remove, summary, recurringMonthly };
