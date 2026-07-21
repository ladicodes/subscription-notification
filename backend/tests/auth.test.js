const request = require("supertest");
const app = require("../src/app");
const { registerUser } = require("./helpers/auth");

describe("health and auth", () => {
  test("health endpoint responds successfully", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, message: "SubPilot API is healthy" });
    expect(res.body.data.status).toBe("ok");
  });

  test("register, login, current user, logout, and profile update", async () => {
    const { response, payload, token } = await registerUser();
    expect(response.status).toBe(201);
    expect(response.headers["set-cookie"].join(";")).toContain("subpilot_token");
    expect(response.body.data.user.password).toBeUndefined();

    const login = await request(app).post("/api/v1/auth/login").send({ email: payload.email, password: payload.password });
    expect(login.status).toBe(200);
    expect(login.body.data.token).toBeTruthy();

    const me = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe(payload.email);

    const updated = await request(app).patch("/api/v1/auth/me").set("Authorization", `Bearer ${token}`).send({ name: "Sam Ladipo", currency: "USD" });
    expect(updated.status).toBe(200);
    expect(updated.body.data.user.name).toBe("Sam Ladipo");
    expect(updated.body.data.user.currency).toBe("USD");

    const logout = await request(app).post("/api/v1/auth/logout");
    expect(logout.status).toBe(200);
  });

  test("rejects invalid registration, duplicate email, wrong password, and unauthenticated requests", async () => {
    const invalid = await request(app).post("/api/v1/auth/register").send({ email: "bad", password: "short" });
    expect(invalid.status).toBe(422);
    expect(invalid.body.success).toBe(false);

    const { payload } = await registerUser({ email: "dupe@example.com" });
    const duplicate = await request(app).post("/api/v1/auth/register").send(payload);
    expect(duplicate.status).toBe(409);

    const wrong = await request(app).post("/api/v1/auth/login").send({ email: payload.email, password: "wrongPassword123" });
    expect(wrong.status).toBe(401);

    const noAuth = await request(app).get("/api/v1/auth/me");
    expect(noAuth.status).toBe(401);
  });
});
