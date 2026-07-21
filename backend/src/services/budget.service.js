const crypto = require("crypto");
const { query } = require("../config/database");
const { monthRange } = require("../utils/date");
const { mapBudget, mapExpense } = require("../utils/rows");

const thresholds = { warning: 80, exceeded: 100 };

const currentMonthYear = (queryParams = {}, now = new Date()) => ({
  month: queryParams.month || now.getUTCMonth() + 1,
  year: queryParams.year || now.getUTCFullYear()
});

const upsertCurrent = async (userId, data) => {
  const { month, year } = currentMonthYear(data);
  const result = await query(
    `INSERT INTO budgets (id, user_id, month, year, monthly_limit, category_limits, currency)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (user_id, month, year)
     DO UPDATE SET monthly_limit=EXCLUDED.monthly_limit, category_limits=EXCLUDED.category_limits, currency=EXCLUDED.currency, updated_at=NOW()
     RETURNING *`,
    [crypto.randomUUID(), userId, month, year, data.monthlyLimit, JSON.stringify(data.categoryLimits || []), data.currency]
  );
  return mapBudget(result.rows[0]);
};

const getCurrent = async (userId, queryParams = {}) => {
  const { month, year } = currentMonthYear(queryParams);
  const result = await query("SELECT * FROM budgets WHERE user_id = $1 AND month = $2 AND year = $3", [userId, month, year]);
  return mapBudget(result.rows[0]) || null;
};

const calculateSummary = async (userId, queryParams = {}) => {
  const { month, year } = currentMonthYear(queryParams);
  const budget = await getCurrent(userId, { month, year });
  const { startDate, endDate } = monthRange(month, year);
  const expenseResult = await query("SELECT * FROM expenses WHERE user_id = $1 AND date >= $2 AND date < $3", [userId, startDate.toISOString(), endDate.toISOString()]);
  const expenses = expenseResult.rows.map(mapExpense);
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const monthlyLimit = budget ? budget.monthlyLimit : 0;
  const percentageUsed = monthlyLimit ? Math.round((totalSpent / monthlyLimit) * 10000) / 100 : 0;
  const status = percentageUsed >= thresholds.exceeded ? "exceeded" : percentageUsed >= thresholds.warning ? "warning" : "safe";
  const categoryBreakdown = (budget ? budget.categoryLimits : []).map((limit) => {
    const spent = expenses.filter((expense) => expense.category === limit.category).reduce((sum, expense) => sum + expense.amount, 0);
    return { category: limit.category, limit: limit.limit, spent, remaining: limit.limit - spent };
  });
  return { monthlyLimit, totalSpent, remaining: monthlyLimit - totalSpent, percentageUsed, status, categoryBreakdown };
};

module.exports = { upsertCurrent, getCurrent, calculateSummary, thresholds, currentMonthYear };
