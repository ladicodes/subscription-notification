const { z } = require("zod");

const uuid = z.string().uuid("Invalid UUID");
const objectId = uuid;
const currency = z.string().regex(/^[A-Za-z]{3}$/, "Currency must be a three-letter code").transform((value) => value.toUpperCase());
const dateString = z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date");
const positiveAmount = z.coerce.number().positive("Amount must be greater than zero");
const pagination = {
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20)
};
const sortOrder = z.enum(["asc", "desc"]).default("desc");

const dateRange = {
  startDate: dateString.optional(),
  endDate: dateString.optional()
};

const refineDateRange = (schema) => schema.refine((data) => {
  const source = data.query || data;
  if (!source.startDate || !source.endDate) return true;
  return new Date(source.endDate) >= new Date(source.startDate);
}, { path: ["endDate"], message: "End date cannot be before start date" });

module.exports = { objectId, uuid, currency, dateString, positiveAmount, pagination, sortOrder, dateRange, refineDateRange };
