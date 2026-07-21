const success = (res, statusCode, message, data = {}) => res.status(statusCode).json({
  success: true,
  message,
  data
});

const list = (res, message, items, pagination, extra = {}) => success(res, 200, message, {
  items,
  pagination,
  ...extra
});

module.exports = { success, list };
