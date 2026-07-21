const service = require("../services/expense.service");
const asyncHandler = require("../utils/asyncHandler");
const { success, list: listResponse } = require("../utils/ApiResponse");

const create = asyncHandler(async (req, res) => success(res, 201, "Expense created successfully", { expense: await service.create(req.user._id, req.body) }));
const list = asyncHandler(async (req, res) => {
  const data = await service.list(req.user._id, req.query);
  return listResponse(res, "Expenses retrieved successfully", data.items, data.pagination);
});
const getOne = asyncHandler(async (req, res) => success(res, 200, "Expense retrieved successfully", { expense: await service.getById(req.user._id, req.params.expenseId) }));
const update = asyncHandler(async (req, res) => success(res, 200, "Expense updated successfully", { expense: await service.update(req.user._id, req.params.expenseId, req.body) }));
const remove = asyncHandler(async (req, res) => {
  await service.remove(req.user._id, req.params.expenseId);
  return success(res, 200, "Expense deleted successfully", {});
});
const summary = asyncHandler(async (req, res) => success(res, 200, "Expense summary retrieved successfully", await service.summary(req.user._id, req.query)));

module.exports = { create, list, getOne, update, remove, summary };
