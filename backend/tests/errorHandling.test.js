const request = require("supertest");
const app = require("../src/app");
const { registerUser } = require("./helpers/auth");

describe("error handling", () => {
  test("unknown route returns JSON 404", async () => {
    const res = await request(app).get("/api/v1/missing");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test("malformed ID and invalid JWT return controlled errors", async () => {
    const { token } = await registerUser();
    const badId = await request(app).get("/api/v1/subscriptions/not-an-id").set("Authorization", `Bearer ${token}`);
    expect(badId.status).toBe(422);
    expect(badId.body.message).toBe("Validation failed");

    const badJwt = await request(app).get("/api/v1/dashboard").set("Authorization", "Bearer not.a.jwt");
    expect(badJwt.status).toBe(401);
    expect(badJwt.body.success).toBe(false);
  });

  test("malformed request body returns controlled error", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .set("Content-Type", "application/json")
      .send('{"email":');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
