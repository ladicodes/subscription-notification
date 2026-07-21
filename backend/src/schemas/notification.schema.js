const { z } = require("zod");
const { objectId, pagination } = require("./common");

const type = z.enum(["renewal_7_days", "renewal_3_days", "renewal_1_day", "renewal_today", "budget_warning", "system"]);

const list = z.object({
  query: z.object({
    ...pagination,
    read: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
    type: type.optional()
  })
});

const params = z.object({ params: z.object({ notificationId: objectId }) });

module.exports = { list, params };
