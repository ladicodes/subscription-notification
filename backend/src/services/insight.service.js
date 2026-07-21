const { query } = require("../config/database");
const { mapExpense, mapSubscription } = require("../utils/rows");
const budgetService = require("./budget.service");
const subscriptionService = require("./subscription.service");
const { daysUntilRenewal, monthRange } = require("../utils/date");

const insight = (id, type, title, message, priority, action) => ({ id, type, title, message, priority, action });

const generateInsights = async (userId, now = new Date()) => {
  const month = now.getUTCMonth() + 1;
  const year = now.getUTCFullYear();
  const { startDate, endDate } = monthRange(month, year);
  const [subscriptionRows, expenseRows, budget] = await Promise.all([
    query("SELECT * FROM subscriptions WHERE user_id = $1", [userId]),
    query("SELECT * FROM expenses WHERE user_id = $1 AND date >= $2 AND date < $3", [userId, startDate.toISOString(), endDate.toISOString()]),
    budgetService.calculateSummary(userId, { month, year })
  ]);
  const subscriptions = subscriptionRows.rows.map(mapSubscription);
  const expenses = expenseRows.rows.map(mapExpense);
  const insights = [];
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const activeSubscriptions = subscriptions.filter((item) => item.status === "active");
  const monthlySubscriptionCost = activeSubscriptions.reduce((sum, item) => sum + subscriptionService.recurringMonthly(item), 0);

  if (budget.status === "warning" || budget.status === "exceeded") {
    insights.push(insight("budget-usage", "warning", "Budget usage is elevated", `You have used ${budget.percentageUsed}% of your monthly budget.`, "high", { label: "View budget", path: "/dashboard/budget" }));
  }

  const soon = activeSubscriptions.find((item) => {
    const days = daysUntilRenewal(item.renewalDate, now);
    return days >= 0 && days <= 3;
  });
  if (soon) {
    insights.push(insight("upcoming-renewal", "info", "Renewal coming soon", `${soon.name} renews within three days.`, "medium", { label: "View subscriptions", path: "/dashboard/subscriptions" }));
  }

  if (totalExpenses > 0 && monthlySubscriptionCost / totalExpenses >= 0.3) {
    insights.push(insight("subscription-ratio", "warning", "Subscription spending is high", "Recurring subscriptions are a large share of this month's spending.", "medium", { label: "Review subscriptions", path: "/dashboard/subscriptions" }));
  }

  const byCategory = new Map();
  expenses.forEach((item) => byCategory.set(item.category, (byCategory.get(item.category) || 0) + item.amount));
  const highest = Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1])[0];
  if (highest) {
    insights.push(insight("highest-category", "info", "Highest spending category", `${highest[0]} is your highest spending category this month.`, "low", { label: "View expenses", path: "/dashboard/expenses" }));
  }

  const inactive = subscriptions.filter((item) => ["paused", "cancelled"].includes(item.status));
  if (inactive.length >= 3) {
    insights.push(insight("inactive-subscriptions", "info", "Several subscriptions are inactive", "You have several paused or cancelled subscriptions to review.", "low", { label: "View subscriptions", path: "/dashboard/subscriptions" }));
  }

  return insights;
};

module.exports = { generateInsights };
