const express = require("express");
const controller = require("../controllers/notification.controller");
const authenticate = require("../middleware/authenticate");
const validate = require("../middleware/validate");
const schema = require("../schemas/notification.schema");

const router = express.Router();
router.use(authenticate);

router.post("/generate-renewal-alerts", controller.generateRenewalAlerts);
router.get("/", validate(schema.list), controller.list);
router.patch("/read-all", controller.markAllRead);
router.patch("/:notificationId/read", validate(schema.params), controller.markRead);
router.delete("/:notificationId", validate(schema.params), controller.remove);

module.exports = router;
