const service = require("../services/insight.service");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/ApiResponse");

const list = asyncHandler(async (req, res) => success(res, 200, "Insights retrieved successfully", { items: await service.generateInsights(req.user._id) }));

module.exports = { list };
