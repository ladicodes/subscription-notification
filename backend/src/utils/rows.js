const toNumber = (value) => Number(value || 0);
const toDateString = (value) => (value ? new Date(value).toISOString() : null);

const mapUser = (row) => row && ({
  _id: row.id,
  id: row.id,
  name: row.name,
  email: row.email,
  currency: row.currency,
  timezone: row.timezone,
  createdAt: toDateString(row.created_at),
  updatedAt: toDateString(row.updated_at)
});

const mapSubscription = (row) => row && ({
  _id: row.id,
  id: row.id,
  userId: row.user_id,
  name: row.name,
  provider: row.provider,
  amount: toNumber(row.amount),
  currency: row.currency,
  billingCycle: row.billing_cycle,
  renewalDate: toDateString(row.renewal_date),
  category: row.category,
  paymentMethod: row.payment_method,
  status: row.status,
  notes: row.notes,
  reminderDays: Array.isArray(row.reminder_days) ? row.reminder_days : JSON.parse(row.reminder_days || "[7,3,1,0]"),
  lastReminderGenerationDate: toDateString(row.last_reminder_generation_date),
  createdAt: toDateString(row.created_at),
  updatedAt: toDateString(row.updated_at)
});

const mapExpense = (row) => row && ({
  _id: row.id,
  id: row.id,
  userId: row.user_id,
  title: row.title,
  amount: toNumber(row.amount),
  currency: row.currency,
  category: row.category,
  date: toDateString(row.date),
  notes: row.notes,
  createdAt: toDateString(row.created_at),
  updatedAt: toDateString(row.updated_at)
});

const mapBudget = (row) => row && ({
  _id: row.id,
  id: row.id,
  userId: row.user_id,
  month: row.month,
  year: row.year,
  monthlyLimit: toNumber(row.monthly_limit),
  categoryLimits: Array.isArray(row.category_limits) ? row.category_limits : JSON.parse(row.category_limits || "[]"),
  currency: row.currency,
  createdAt: toDateString(row.created_at),
  updatedAt: toDateString(row.updated_at)
});

const mapNotification = (row) => row && ({
  _id: row.id,
  id: row.id,
  userId: row.user_id,
  subscriptionId: row.subscription_id,
  title: row.title,
  message: row.message,
  type: row.type,
  scheduledFor: toDateString(row.scheduled_for),
  read: row.read,
  readAt: toDateString(row.read_at),
  createdAt: toDateString(row.created_at),
  updatedAt: toDateString(row.updated_at)
});

module.exports = { mapUser, mapSubscription, mapExpense, mapBudget, mapNotification };
