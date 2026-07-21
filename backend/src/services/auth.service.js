const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const ApiError = require("../utils/ApiError");
const { query } = require("../config/database");
const { mapUser } = require("../utils/rows");
const { signToken } = require("../utils/token");

const serializeAuth = (user) => ({ user, token: signToken(user.id) });

const register = async (data) => {
  const existing = await query("SELECT id FROM users WHERE email = $1", [data.email]);
  if (existing.rows[0]) throw new ApiError(409, "Email is already registered");
  const passwordHash = await bcrypt.hash(data.password, 12);
  const result = await query(
    `INSERT INTO users (id, name, email, password_hash, currency, timezone)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [crypto.randomUUID(), data.name, data.email, passwordHash, data.currency || "NGN", data.timezone || "Africa/Lagos"]
  );
  return serializeAuth(mapUser(result.rows[0]));
};

const login = async ({ email, password }) => {
  const result = await query("SELECT * FROM users WHERE email = $1", [email]);
  const row = result.rows[0];
  if (!row || !(await bcrypt.compare(password, row.password_hash))) throw new ApiError(401, "Invalid email or password");
  return serializeAuth(mapUser(row));
};

const updateProfile = async (userId, data) => {
  const current = await query("SELECT * FROM users WHERE id = $1", [userId]);
  const user = current.rows[0];
  const result = await query(
    `UPDATE users SET name = $2, currency = $3, timezone = $4, updated_at = NOW()
     WHERE id = $1 RETURNING *`,
    [userId, data.name || user.name, data.currency || user.currency, data.timezone || user.timezone]
  );
  return mapUser(result.rows[0]);
};

module.exports = { register, login, updateProfile };
