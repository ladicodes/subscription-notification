const express = require("express");
const controller = require("../controllers/insight.controller");
const authenticate = require("../middleware/authenticate");

const router = express.Router();
router.get("/", authenticate, controller.list);

module.exports = router;
