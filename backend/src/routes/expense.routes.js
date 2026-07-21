const express = require("express");
const controller = require("../controllers/expense.controller");
const authenticate = require("../middleware/authenticate");
const validate = require("../middleware/validate");
const schema = require("../schemas/expense.schema");

const router = express.Router();
router.use(authenticate);

router.get("/summary", validate(schema.summary), controller.summary);
router.route("/").post(validate(schema.create), controller.create).get(validate(schema.list), controller.list);
router.route("/:expenseId").get(validate(schema.params), controller.getOne).patch(validate(schema.update), controller.update).delete(validate(schema.params), controller.remove);

module.exports = router;
