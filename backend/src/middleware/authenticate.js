const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const env = require("../config/environment");
const { query } = require("../config/database");
const { mapUser } = require("../utils/rows");
const { verifyToken } = require("../utils/token");

module.exports = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : null;
  const token = bearer || req.cookies[env.COOKIE_NAME];

  if (!token) throw new ApiError(401, "Authentication required");

  const payload = verifyToken(token);
  const result = await query("SELECT * FROM users WHERE id = $1", [payload.sub]);
  const user = mapUser(result.rows[0]);
  if (!user) throw new ApiError(401, "Authentication required");

  req.user = user;
  return next();
});
