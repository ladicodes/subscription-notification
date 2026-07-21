const env = require("../config/environment");
const authService = require("../services/auth.service");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/ApiResponse");
const { cookieOptions } = require("../utils/token");

const setAuthCookie = (res, token) => res.cookie(env.COOKIE_NAME, token, cookieOptions());

const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  setAuthCookie(res, data.token);
  return success(res, 201, "User registered successfully", data);
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  setAuthCookie(res, data.token);
  return success(res, 200, "Login successful", data);
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie(env.COOKIE_NAME, { httpOnly: true, secure: env.isProduction ? true : env.COOKIE_SECURE, sameSite: env.COOKIE_SAME_SITE });
  return success(res, 200, "Logout successful", {});
});

const me = asyncHandler(async (req, res) => success(res, 200, "Current user retrieved successfully", { user: req.user }));

const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  return success(res, 200, "Profile updated successfully", { user });
});

module.exports = { register, login, logout, me, updateProfile };
