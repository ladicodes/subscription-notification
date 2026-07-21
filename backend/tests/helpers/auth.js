const request = require("supertest");
const app = require("../../src/app");

const registerUser = async (overrides = {}) => {
  const payload = {
    name: "Samuel Ladipo",
    email: `samuel-${Date.now()}-${Math.random()}@example.com`,
    password: "securePassword123",
    currency: "NGN",
    timezone: "Africa/Lagos",
    ...overrides
  };
  const response = await request(app).post("/api/v1/auth/register").send(payload);
  return { response, token: response.body.data.token, user: response.body.data.user, payload };
};

module.exports = { registerUser };
