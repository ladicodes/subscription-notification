const { query } = require("../config/database");
const { monthRange, daysUntilRenewal } = require("../utils/date");
const { mapExpense, mapSubscription } = require("../utils/rows");
const budgetService = require("./budget.service");
const expenseService = require("./expense.service");
const subscriptionService = require("./subscription.service");
const insightService = require("./insight.service");

const getDashboard = async (userId, now = new Date()) => {
  const month = now.getUTCMonth() + 1;
  const year = now.getUTCFullYear();
  const { startDate, endDate } = monthRange(month, year);
  const [subscriptionRows, expenseRows, unreadRows, budget, expenseSummary, insights] = await Promise.all([
    query("SELECT * FROM subscriptions WHERE user_id = $1", [userId]),
    query("SELECT * FROM expenses WHERE user_id = $1 AND date >= $2 AND date < $3 ORDER BY date DESC", [userId, startDate.toISOString(), endDate.toISOString()]),
    query("SELECT COUNT(*) AS count FROM notifications WHERE user_id = $1 AND read = FALSE", [userId]),
    budgetService.calculateSummary(userId, { month, year }),
    expenseService.summary(userId, { month, year }),
    insightService.generateInsights(userId, now)
  ]);
  const subscriptions = subscriptionRows.rows.map(mapSubscription);
  const expenses = expenseRows.rows.map(mapExpense);
  const activeSubscriptions = subscriptions.filter((item) => item.status === "active");
  const monthlySubscriptionCost = activeSubscriptions.reduce((sum, item) => sum + subscriptionService.recurringMonthly(item), 0);
  const upcomingRenewals = activeSubscriptions.filter((item) => {
    const days = daysUntilRenewal(item.renewalDate, now);
    return days >= 0 && days <= 30;
  });
  return {
    summary: {
      monthlyExpenses: expenses.reduce((sum, item) => sum + item.amount, 0),
      activeSubscriptions: activeSubscriptions.length,
      monthlySubscriptionCost,
      upcomingRenewalCount: upcomingRenewals.length,
      unreadNotificationCount: Number(unreadRows.rows[0].count)
    },
    budget: {
      monthlyLimit: budget.monthlyLimit,
      totalSpent: budget.totalSpent,
      remaining: budget.remaining,
      percentageUsed: budget.percentageUsed,
      status: budget.status
    },
    upcomingRenewals,
    recentExpenses: expenses.slice(0, 5),
    expensesByCategory: expenseSummary.expensesByCategory,
    monthlySpendingTrend: expenseSummary.monthlyTrend,
    insights
  };
};

module.exports = { getDashboard };
