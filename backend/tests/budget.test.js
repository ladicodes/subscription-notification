const request = require("supertest");
const app = require("../src/app");
const { registerUser } = require("./helpers/auth");

describe("budgets", () => {
  test("creates and updates current budget and calculates safe, warning, and exceeded states", async () => {
    const { token } = await registerUser();
    const body = { month: 1, year: 2030, monthlyLimit: 10000, currency: "NGN", categoryLimits: [{ category: "food", limit: 8000 }] };
    const created = await request(app).put("/api/v1/budgets/current").set("Authorization", `Bearer ${token}`).send(body);
    expect(created.status).toBe(200);
    expect(created.body.data.budget.monthlyLimit).toBe(10000);

    const updated = await request(app).put("/api/v1/budgets/current").set("Authorization", `Bearer ${token}`).send({ ...body, monthlyLimit: 12000 });
    expect(updated.body.data.budget.monthlyLimit).toBe(12000);

    await request(app).post("/api/v1/expenses").set("Authorization", `Bearer ${token}`).send({ title: "Food", amount: 9000, currency: "NGN", category: "food", date: "2030-01-10" });
    let summary = await request(app).get("/api/v1/budgets/current/summary?month=1&year=2030").set("Authorization", `Bearer ${token}`);
    expect(summary.body.data.status).toBe("safe");
    expect(summary.body.data.remaining).toBe(3000);

    await request(app).post("/api/v1/expenses").set("Authorization", `Bearer ${token}`).send({ title: "More", amount: 1500, currency: "NGN", category: "food", date: "2030-01-11" });
    summary = await request(app).get("/api/v1/budgets/current/summary?month=1&year=2030").set("Authorization", `Bearer ${token}`);
    expect(summary.body.data.status).toBe("warning");

    await request(app).post("/api/v1/expenses").set("Authorization", `Bearer ${token}`).send({ title: "More", amount: 3000, currency: "NGN", category: "food", date: "2030-01-12" });
    summary = await request(app).get("/api/v1/budgets/current/summary?month=1&year=2030").set("Authorization", `Bearer ${token}`);
    expect(summary.body.data.status).toBe("exceeded");

    const invalid = await request(app).put("/api/v1/budgets/current").set("Authorization", `Bearer ${token}`).send({ ...body, categoryLimits: [{ category: "", limit: -1 }] });
    expect(invalid.status).toBe(422);
  });
});
