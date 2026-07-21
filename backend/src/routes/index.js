const express = require("express");
const env = require("../config/environment");
const { success } = require("../utils/ApiResponse");

const router = express.Router();

router.get("/health", (req, res) => success(res, 200, "SubPilot API is healthy", {
  status: "ok",
  environment: env.NODE_ENV,
  timestamp: new Date().toISOString()
}));

router.use("/auth", require("./auth.routes"));
router.use("/subscriptions", require("./subscription.routes"));
router.use("/expenses", require("./expense.routes"));
router.use("/budgets", require("./budget.routes"));
router.use("/notifications", require("./notification.routes"));
router.use("/dashboard", require("./dashboard.routes"));
router.use("/insights", require("./insight.routes"));

module.exports = router;
