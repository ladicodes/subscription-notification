const express = require("express");
const controller = require("../controllers/budget.controller");
const authenticate = require("../middleware/authenticate");
const validate = require("../middleware/validate");
const schema = require("../schemas/budget.schema");

const router = express.Router();
router.use(authenticate);

router.put("/current", validate(schema.upsertCurrent), controller.upsertCurrent);
router.get("/current", validate(schema.currentQuery), controller.getCurrent);
router.get("/current/summary", validate(schema.currentQuery), controller.summary);

module.exports = router;
