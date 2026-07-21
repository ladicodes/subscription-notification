const { z } = require("zod");
const { currency, dateRange, dateString, objectId, pagination, positiveAmount, refineDateRange, sortOrder } = require("./common");

const sortBy = z.enum(["createdAt", "date", "amount", "title"]).default("date");
const category = z.string().trim().min(1);

const create = z.object({
  body: z.object({
    title: z.string().trim().min(1),
    amount: positiveAmount,
    currency,
    category,
    date: dateString,
    notes: z.string().trim().optional()
  })
});

const update = z.object({
  params: z.object({ expenseId: objectId }),
  body: create.shape.body.partial().refine((data) => Object.keys(data).length > 0, "At least one field is required")
});

const params = z.object({ params: z.object({ expenseId: objectId }) });
const list = refineDateRange(z.object({
  query: z.object({
    ...pagination,
    ...dateRange,
    category: z.string().trim().optional(),
    search: z.string().trim().optional(),
    sortBy,
    sortOrder
  })
}));
const summary = refineDateRange(z.object({
  query: z.object({
    month: z.coerce.number().int().min(1).max(12).optional(),
    year: z.coerce.number().int().min(2000).max(2100).optional(),
    ...dateRange
  })
}));

module.exports = { create, update, params, list, summary };
