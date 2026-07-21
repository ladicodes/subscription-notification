const crypto = require("crypto");
const ApiError = require("../utils/ApiError");
const { query } = require("../config/database");
const { buildPagination, metadata } = require("../utils/pagination");
const { daysUntilRenewal, startOfUserDay } = require("../utils/date");
const { mapNotification, mapSubscription } = require("../utils/rows");

const typeByDay = { 7: "renewal_7_days", 3: "renewal_3_days", 1: "renewal_1_day", 0: "renewal_today" };

const generateRenewalAlerts = async (userId, now = new Date()) => {
  const result = await query("SELECT * FROM subscriptions WHERE user_id = $1 AND status = 'active'", [userId]);
  const subscriptions = result.rows.map(mapSubscription);
  let generatedCount = 0;
  for (const subscription of subscriptions) {
    const days = daysUntilRenewal(subscription.renewalDate, now);
    if (!subscription.reminderDays.includes(days) || typeByDay[days] === undefined) continue;
    const type = typeByDay[days];
    const scheduledFor = startOfUserDay(subscription.renewalDate).toISOString();
    const existing = await query(
      "SELECT id FROM notifications WHERE user_id = $1 AND subscription_id = $2 AND type = $3 AND scheduled_for = $4",
      [userId, subscription.id, type, scheduledFor]
    );
    if (existing.rows[0]) continue;
    await query(
      `INSERT INTO notifications (id, user_id, subscription_id, title, message, type, scheduled_for)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (user_id, subscription_id, type, scheduled_for) DO NOTHING`,
      [crypto.randomUUID(), userId, subscription.id, days === 0 ? `${subscription.name} renews today` : `${subscription.name} renews in ${days} days`, `${subscription.name} renewal is scheduled for ${new Date(subscription.renewalDate).toISOString()}.`, type, scheduledFor]
    );
    generatedCount += 1;
  }
  return { generatedCount };
};

const list = async (userId, queryParams) => {
  const { page, limit, skip } = buildPagination(queryParams);
  const where = ["user_id = $1"];
  const values = [userId];
  if (queryParams.read !== undefined) {
    values.push(queryParams.read);
    where.push(`read = $${values.length}`);
  }
  if (queryParams.type) {
    values.push(queryParams.type);
    where.push(`type = $${values.length}`);
  }
  const whereSql = where.join(" AND ");
  const [items, count, unread] = await Promise.all([
    query(`SELECT * FROM notifications WHERE ${whereSql} ORDER BY created_at DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`, [...values, limit, skip]),
    query(`SELECT COUNT(*) AS count FROM notifications WHERE ${whereSql}`, values),
    query("SELECT COUNT(*) AS count FROM notifications WHERE user_id = $1 AND read = FALSE", [userId])
  ]);
  return { items: items.rows.map(mapNotification), pagination: metadata(page, limit, Number(count.rows[0].count)), unreadCount: Number(unread.rows[0].count) };
};

const markRead = async (userId, notificationId) => {
  const result = await query("UPDATE notifications SET read = TRUE, read_at = NOW(), updated_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *", [notificationId, userId]);
  const notification = mapNotification(result.rows[0]);
  if (!notification) throw new ApiError(404, "Notification not found");
  return notification;
};

const markAllRead = async (userId) => {
  const result = await query("UPDATE notifications SET read = TRUE, read_at = NOW(), updated_at = NOW() WHERE user_id = $1 AND read = FALSE", [userId]);
  return { modifiedCount: result.rowCount };
};

const remove = async (userId, notificationId) => {
  const result = await query("DELETE FROM notifications WHERE id = $1 AND user_id = $2", [notificationId, userId]);
  if (!result.rowCount) throw new ApiError(404, "Notification not found");
};

module.exports = { generateRenewalAlerts, list, markRead, markAllRead, remove };
