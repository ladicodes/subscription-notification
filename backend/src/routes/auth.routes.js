const express = require("express");
const controller = require("../controllers/auth.controller");
const authenticate = require("../middleware/authenticate");
const validate = require("../middleware/validate");
const schema = require("../schemas/auth.schema");

const router = express.Router();

router.post("/register", validate(schema.register), controller.register);
router.post("/login", validate(schema.login), controller.login);
router.post("/logout", controller.logout);
router.get("/me", authenticate, controller.me);
router.patch("/me", authenticate, validate(schema.updateProfile), controller.updateProfile);

module.exports = router;
