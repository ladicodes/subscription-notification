const ApiError = require("../utils/ApiError");
const env = require("../config/environment");

module.exports = (err, req, res, next) => {
  let error = err;
  void next;

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    error = new ApiError(400, "Malformed JSON body");
  }

  if (err.code === "23505") {
    error = new ApiError(409, "Duplicate resource conflict");
  }

  if (err.code === "23514" || err.code === "22P02") {
    error = new ApiError(400, "Database validation failed");
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    error = new ApiError(401, "Invalid or expired token");
  }

  const statusCode = error.statusCode || 500;
  const payload = {
    success: false,
    message: error.message || "Unexpected server error",
    errors: error.errors || []
  };

  if (!env.isProduction && statusCode >= 500) {
    payload.stack = error.stack;
  }

  return res.status(statusCode).json(payload);
};
