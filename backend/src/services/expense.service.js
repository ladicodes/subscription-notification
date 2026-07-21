const crypto = require("crypto");
const ApiError = require("../utils/ApiError");
const { query } = require("../config/database");
const { buildPagination, metadata } = require("../utils/pagination");
const { monthRange } = require("../utils/date");
const { mapExpense } = require("../utils/rows");

const sortColumns = { createdAt: "created_at", date: "date", amount: "amount", title: "title" };

const buildFilter = (userId, queryParams = {}) => {
  const where = ["user_id = $1"];
  const values = [userId];
  const add = (clause, value) => {
    values.push(value);
    where.push(clause.replace("?", `$${values.length}`));
  };
  if (queryParams.category) add("category = ?", queryParams.category);
  if (queryParams.search) add("title ILIKE ?", `%${queryParams.search}%`);
  if (queryParams.startDate) add("date >= ?", queryParams.startDate);
  if (queryParams.endDate) add("date <= ?", queryParams.endDate);
  return { where: where.join(" AND "), values };
};

const create = async (userId, data) => {
  const result = await query(
    `INSERT INTO expenses (id, user_id, title, amount, currency, category, date, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [crypto.randomUUID(), userId, data.title, data.amount, data.currency, data.category, data.date, data.notes || ""]
  );
  return mapExpense(result.rows[0]);
};

const list = async (userId, queryParams) => {
  const { page, limit, skip } = buildPagination(queryParams);
  const filter = buildFilter(userId, queryParams);
  const sort = `${sortColumns[queryParams.sortBy]} ${queryParams.sortOrder === "asc" ? "ASC" : "DESC"}`;
  const [items, count] = await Promise.all([
    query(`SELECT * FROM expenses WHERE ${filter.where} ORDER BY ${sort} LIMIT $${filter.values.length + 1} OFFSET $${filter.values.length + 2}`, [...filter.values, limit, skip]),
    query(`SELECT COUNT(*) AS count FROM expenses WHERE ${filter.where}`, filter.values)
  ]);
  return { items: items.rows.map(mapExpense), pagination: metadata(page, limit, Number(count.rows[0].count)) };
};

const getById = async (userId, expenseId) => {
  const result = await query("SELECT * FROM expenses WHERE id = $1 AND user_id = $2", [expenseId, userId]);
  const expense = mapExpense(result.rows[0]);
  if (!expense) throw new ApiError(404, "Expense not found");
  return expense;
};

const update = async (userId, expenseId, data) => {
  const current = await getById(userId, expenseId);
  const result = await query(
    `UPDATE expenses SET title=$3, amount=$4, currency=$5, category=$6, date=$7, notes=$8, updated_at=NOW()
     WHERE id=$1 AND user_id=$2 RETURNING *`,
    [expenseId, userId, data.title || current.title, data.amount ?? current.amount, data.currency || current.currency, data.category || current.category, data.date || current.date, data.notes ?? current.notes]
  );
  return mapExpense(result.rows[0]);
};

const remove = async (userId, expenseId) => {
  const result = await query("DELETE FROM expenses WHERE id = $1 AND user_id = $2", [expenseId, userId]);
  if (!result.rowCount) throw new ApiError(404, "Expense not found");
};

const summary = async (userId, queryParams = {}) => {
  const filter = buildFilter(userId, queryParams);
  if (queryParams.month && queryParams.year) {
    const { startDate, endDate } = monthRange(queryParams.month, queryParams.year);
    filter.values.push(startDate.toISOString(), endDate.toISOString());
    filter.where += ` AND date >= $${filter.values.length - 1} AND date < $${filter.values.length}`;
  }
  const result = await query(`SELECT * FROM expenses WHERE ${filter.where} ORDER BY date ASC`, filter.values);
  const expenses = result.rows.map(mapExpense);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const byCategory = new Map();
  const byMonth = new Map();
  expenses.forEach((item) => {
    byCategory.set(item.category, (byCategory.get(item.category) || 0) + item.amount);
    const date = new Date(item.date);
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    byMonth.set(key, (byMonth.get(key) || 0) + item.amount);
  });
  return {
    totalExpenses,
    transactionCount: expenses.length,
    averageExpense: expenses.length ? totalExpenses / expenses.length : 0,
    expensesByCategory: Array.from(byCategory.entries()).map(([category, amount]) => ({ category, amount, percentage: totalExpenses ? Math.round((amount / totalExpenses) * 10000) / 100 : 0 })),
    dailyTrend: expenses.map((item) => ({ date: item.date, amount: item.amount })),
    monthlyTrend: Array.from(byMonth.entries()).map(([month, amount]) => ({ month, amount }))
  };
};

module.exports = { create, list, getById, update, remove, summary, buildFilter };
