const jwt = require("jsonwebtoken");
const env = require("../config/environment");

const signToken = (userId) => jwt.sign({ sub: userId.toString() }, env.JWT_SECRET, {
  expiresIn: env.JWT_EXPIRES_IN
});

const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET);

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction ? true : env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAME_SITE,
  maxAge: 7 * 24 * 60 * 60 * 1000
});

module.exports = { signToken, verifyToken, cookieOptions };
