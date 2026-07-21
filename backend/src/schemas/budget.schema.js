const { z } = require("zod");
const { currency, positiveAmount } = require("./common");

const currentQuery = z.object({
  query: z.object({
    month: z.coerce.number().int().min(1).max(12).optional(),
    year: z.coerce.number().int().min(2000).max(2100).optional()
  })
});

const upsertCurrent = z.object({
  body: z.object({
    month: z.coerce.number().int().min(1).max(12).optional(),
    year: z.coerce.number().int().min(2000).max(2100).optional(),
    monthlyLimit: positiveAmount,
    categoryLimits: z.array(z.object({
      category: z.string().trim().min(1),
      limit: positiveAmount
    })).default([]),
    currency
  })
});

module.exports = { currentQuery, upsertCurrent };
