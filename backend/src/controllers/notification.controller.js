const service = require("../services/notification.service");
const asyncHandler = require("../utils/asyncHandler");
const { success, list: listResponse } = require("../utils/ApiResponse");

const generateRenewalAlerts = asyncHandler(async (req, res) => success(res, 200, "Renewal alerts generated successfully", await service.generateRenewalAlerts(req.user._id)));
const list = asyncHandler(async (req, res) => {
  const data = await service.list(req.user._id, req.query);
  return listResponse(res, "Notifications retrieved successfully", data.items, data.pagination, { unreadCount: data.unreadCount });
});
const markRead = asyncHandler(async (req, res) => success(res, 200, "Notification marked as read", { notification: await service.markRead(req.user._id, req.params.notificationId) }));
const markAllRead = asyncHandler(async (req, res) => success(res, 200, "Notifications marked as read", await service.markAllRead(req.user._id)));
const remove = asyncHandler(async (req, res) => {
  await service.remove(req.user._id, req.params.notificationId);
  return success(res, 200, "Notification deleted successfully", {});
});

module.exports = { generateRenewalAlerts, list, markRead, markAllRead, remove };
