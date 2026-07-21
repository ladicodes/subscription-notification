const service = require("../services/subscription.service");
const asyncHandler = require("../utils/asyncHandler");
const { success, list: listResponse } = require("../utils/ApiResponse");

const create = asyncHandler(async (req, res) => success(res, 201, "Subscription created successfully", { subscription: await service.create(req.user._id, req.body) }));
const list = asyncHandler(async (req, res) => {
  const data = await service.list(req.user._id, req.query);
  return listResponse(res, "Subscriptions retrieved successfully", data.items, data.pagination);
});
const getOne = asyncHandler(async (req, res) => success(res, 200, "Subscription retrieved successfully", { subscription: await service.getById(req.user._id, req.params.subscriptionId) }));
const update = asyncHandler(async (req, res) => success(res, 200, "Subscription updated successfully", { subscription: await service.update(req.user._id, req.params.subscriptionId, req.body) }));
const remove = asyncHandler(async (req, res) => {
  await service.remove(req.user._id, req.params.subscriptionId);
  return success(res, 200, "Subscription deleted successfully", {});
});
const summary = asyncHandler(async (req, res) => success(res, 200, "Subscription summary retrieved successfully", await service.summary(req.user._id)));

module.exports = { create, list, getOne, update, remove, summary };
