const MS_PER_DAY = 24 * 60 * 60 * 1000;

const startOfUserDay = (date = new Date()) => {
  const value = new Date(date);
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
};

const daysUntilRenewal = (renewalDate, now = new Date()) => {
  const start = startOfUserDay(now);
  const renewal = startOfUserDay(renewalDate);
  return Math.round((renewal - start) / MS_PER_DAY);
};

const isReminderDue = (renewalDate, reminderDays, now = new Date()) => reminderDays.includes(daysUntilRenewal(renewalDate, now));

const calculateNextRenewalDate = (renewalDate, billingCycle) => {
  const next = new Date(renewalDate);
  if (billingCycle === "weekly") next.setUTCDate(next.getUTCDate() + 7);
  if (billingCycle === "monthly") next.setUTCMonth(next.getUTCMonth() + 1);
  if (billingCycle === "quarterly") next.setUTCMonth(next.getUTCMonth() + 3);
  if (billingCycle === "yearly") next.setUTCFullYear(next.getUTCFullYear() + 1);
  return next;
};

const monthRange = (month, year) => ({
  startDate: new Date(Date.UTC(year, month - 1, 1)),
  endDate: new Date(Date.UTC(year, month, 1))
});

module.exports = { startOfUserDay, daysUntilRenewal, isReminderDue, calculateNextRenewalDate, monthRange };
