const request = require("supertest");
const app = require("../src/app");
const { registerUser } = require("./helpers/auth");

const payload = (overrides = {}) => ({
  name: "Netflix",
  provider: "Netflix",
  amount: 1200,
  currency: "NGN",
  billingCycle: "monthly",
  renewalDate: "2030-01-15T00:00:00.000Z",
  category: "entertainment",
  paymentMethod: "card",
  ...overrides
});

describe("subscriptions", () => {
  test("creates, lists, filters, summarizes, updates, and deletes subscriptions", async () => {
    const { token } = await registerUser();
    const created = await request(app).post("/api/v1/subscriptions").set("Authorization", `Bearer ${token}`).send(payload());
    expect(created.status).toBe(201);
    expect(created.body.data.subscription.amount).toBe(1200);

    await request(app).post("/api/v1/subscriptions").set("Authorization", `Bearer ${token}`).send(payload({ name: "Annual", amount: 12000, billingCycle: "yearly", status: "paused" }));

    const list = await request(app).get("/api/v1/subscriptions?status=active&sortBy=amount&sortOrder=asc").set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.data.items).toHaveLength(1);
    expect(list.body.data.pagination.totalItems).toBe(1);

    const summary = await request(app).get("/api/v1/subscriptions/summary").set("Authorization", `Bearer ${token}`);
    expect(summary.status).toBe(200);
    expect(summary.body.data.activeCount).toBe(1);
    expect(summary.body.data.monthlyRecurringTotal).toBe(1200);

    const id = created.body.data.subscription._id;
    const one = await request(app).get(`/api/v1/subscriptions/${id}`).set("Authorization", `Bearer ${token}`);
    expect(one.body.data.subscription.name).toBe("Netflix");

    const updated = await request(app).patch(`/api/v1/subscriptions/${id}`).set("Authorization", `Bearer ${token}`).send({ amount: 1500 });
    expect(updated.body.data.subscription.amount).toBe(1500);

    const deleted = await request(app).delete(`/api/v1/subscriptions/${id}`).set("Authorization", `Bearer ${token}`);
    expect(deleted.status).toBe(200);
  });

  test("validates fields and prevents cross-user access", async () => {
    const first = await registerUser();
    const second = await registerUser();
    const invalid = await request(app).post("/api/v1/subscriptions").set("Authorization", `Bearer ${first.token}`).send({ name: "Bad" });
    expect(invalid.status).toBe(422);

    const created = await request(app).post("/api/v1/subscriptions").set("Authorization", `Bearer ${first.token}`).send(payload());
    const stolen = await request(app).get(`/api/v1/subscriptions/${created.body.data.subscription._id}`).set("Authorization", `Bearer ${second.token}`);
    expect(stolen.status).toBe(404);
  });
});
