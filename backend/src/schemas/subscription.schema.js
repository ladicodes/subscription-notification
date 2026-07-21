const { z } = require("zod");
const { currency, dateString, objectId, pagination, positiveAmount, sortOrder } = require("./common");

const billingCycle = z.enum(["weekly", "monthly", "quarterly", "yearly", "custom"]);
const status = z.enum(["active", "paused", "cancelled"]);
const sortBy = z.enum(["createdAt", "renewalDate", "amount", "name"]).default("createdAt");

const base = {
  name: z.string().trim().min(1),
  provider: z.string().trim().optional(),
  amount: positiveAmount,
  currency,
  billingCycle,
  renewalDate: dateString,
  category: z.string().trim().min(1),
  paymentMethod: z.string().trim().optional(),
  status: status.optional(),
  notes: z.string().trim().optional(),
  reminderDays: z.array(z.number().int().min(0).max(60)).min(1).optional()
};

const create = z.object({ body: z.object(base) });
const update = z.object({
  params: z.object({ subscriptionId: objectId }),
  body: z.object({ ...base, amount: positiveAmount.optional(), currency: currency.optional(), billingCycle: billingCycle.optional(), renewalDate: dateString.optional(), category: z.string().trim().min(1).optional(), name: z.string().trim().min(1).optional() }).partial().refine((data) => Object.keys(data).length > 0, "At least one field is required")
});
const params = z.object({ params: z.object({ subscriptionId: objectId }) });
const list = z.object({
  query: z.object({
    ...pagination,
    status: status.optional(),
    category: z.string().trim().optional(),
    search: z.string().trim().optional(),
    sortBy,
    sortOrder,
    upcomingWithinDays: z.coerce.number().int().min(0).max(366).optional()
  })
});

module.exports = { create, update, params, list };
