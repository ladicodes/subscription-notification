const request = require("supertest");
const app = require("../src/app");
const { registerUser } = require("./helpers/auth");

describe("dashboard", () => {
  test("returns empty dashboard safely for a new user", async () => {
    const { token } = await registerUser();
    const dashboard = await request(app).get("/api/v1/dashboard").set("Authorization", `Bearer ${token}`);
    expect(dashboard.status).toBe(200);
    expect(dashboard.body.data.summary.monthlyExpenses).toBe(0);
    expect(dashboard.body.data.insights).toEqual([]);
  });

  test("returns populated dashboard totals", async () => {
    const { token } = await registerUser();
    const now = new Date();
    const month = now.getUTCMonth() + 1;
    const year = now.getUTCFullYear();
    const renewalDate = new Date();
    renewalDate.setUTCDate(renewalDate.getUTCDate() + 2);

    await request(app).put("/api/v1/budgets/current").set("Authorization", `Bearer ${token}`).send({ month, year, monthlyLimit: 10000, currency: "NGN", categoryLimits: [] });
    await request(app).post("/api/v1/expenses").set("Authorization", `Bearer ${token}`).send({ title: "Books", amount: 9000, currency: "NGN", category: "education", date: now.toISOString() });
    await request(app).post("/api/v1/subscriptions").set("Authorization", `Bearer ${token}`).send({ name: "Tool", provider: "Tool", amount: 4000, currency: "NGN", billingCycle: "monthly", renewalDate: renewalDate.toISOString(), category: "tools" });

    const dashboard = await request(app).get("/api/v1/dashboard").set("Authorization", `Bearer ${token}`);
    expect(dashboard.body.data.summary.monthlyExpenses).toBe(9000);
    expect(dashboard.body.data.summary.activeSubscriptions).toBe(1);
    expect(dashboard.body.data.budget.status).toBe("warning");
  });
});
