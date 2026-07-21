const service = require("../services/budget.service");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/ApiResponse");

const upsertCurrent = asyncHandler(async (req, res) => success(res, 200, "Budget saved successfully", { budget: await service.upsertCurrent(req.user._id, req.body) }));
const getCurrent = asyncHandler(async (req, res) => success(res, 200, "Budget retrieved successfully", { budget: await service.getCurrent(req.user._id, req.query) }));
const summary = asyncHandler(async (req, res) => success(res, 200, "Budget summary retrieved successfully", await service.calculateSummary(req.user._id, req.query)));

module.exports = { upsertCurrent, getCurrent, summary };
