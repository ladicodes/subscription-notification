const service = require("../services/dashboard.service");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/ApiResponse");

const dashboard = asyncHandler(async (req, res) => success(res, 200, "Dashboard retrieved successfully", await service.getDashboard(req.user._id)));

module.exports = { dashboard };
