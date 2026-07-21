const request = require("supertest");
const app = require("../src/app");
const { registerUser } = require("./helpers/auth");

describe("insights", () => {
  test("produces budget warning, upcoming renewal, and highest-category insights", async () => {
    const { token } = await registerUser();
    const now = new Date();
    const month = now.getUTCMonth() + 1;
    const year = now.getUTCFullYear();
    const renewalDate = new Date();
    renewalDate.setUTCDate(renewalDate.getUTCDate() + 2);

    await request(app).put("/api/v1/budgets/current").set("Authorization", `Bearer ${token}`).send({ month, year, monthlyLimit: 10000, currency: "NGN", categoryLimits: [] });
    await request(app).post("/api/v1/expenses").set("Authorization", `Bearer ${token}`).send({ title: "Books", amount: 9000, currency: "NGN", category: "education", date: now.toISOString() });
    await request(app).post("/api/v1/subscriptions").set("Authorization", `Bearer ${token}`).send({ name: "Tool", provider: "Tool", amount: 4000, currency: "NGN", billingCycle: "monthly", renewalDate: renewalDate.toISOString(), category: "tools" });

    const insights = await request(app).get("/api/v1/insights").set("Authorization", `Bearer ${token}`);
    expect(insights.body.data.items.map((item) => item.id)).toEqual(expect.arrayContaining(["budget-usage", "upcoming-renewal", "highest-category"]));
  });

  test("safely returns empty insights array where appropriate", async () => {
    const { token } = await registerUser();
    const insights = await request(app).get("/api/v1/insights").set("Authorization", `Bearer ${token}`);
    expect(insights.body.data.items).toEqual([]);
  });
});
