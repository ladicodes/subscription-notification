const request = require("supertest");
const app = require("../src/app");
const { registerUser } = require("./helpers/auth");

const expense = (overrides = {}) => ({ title: "Lunch", amount: 5000, currency: "NGN", category: "food", date: "2030-01-10T00:00:00.000Z", ...overrides });

describe("expenses", () => {
  test("creates, lists, filters, summarizes, updates, deletes, and protects expenses", async () => {
    const first = await registerUser();
    const second = await registerUser();
    const created = await request(app).post("/api/v1/expenses").set("Authorization", `Bearer ${first.token}`).send(expense());
    expect(created.status).toBe(201);
    await request(app).post("/api/v1/expenses").set("Authorization", `Bearer ${first.token}`).send(expense({ title: "Bus", amount: 2000, category: "transport" }));

    const list = await request(app).get("/api/v1/expenses?category=food&startDate=2030-01-01&endDate=2030-01-31").set("Authorization", `Bearer ${first.token}`);
    expect(list.body.data.items).toHaveLength(1);

    const summary = await request(app).get("/api/v1/expenses/summary?month=1&year=2030").set("Authorization", `Bearer ${first.token}`);
    expect(summary.body.data.totalExpenses).toBe(7000);
    expect(summary.body.data.expensesByCategory.map((item) => item.category)).toContain("food");

    const id = created.body.data.expense._id;
    const updated = await request(app).patch(`/api/v1/expenses/${id}`).set("Authorization", `Bearer ${first.token}`).send({ amount: 6000 });
    expect(updated.body.data.expense.amount).toBe(6000);

    const stolen = await request(app).get(`/api/v1/expenses/${id}`).set("Authorization", `Bearer ${second.token}`);
    expect(stolen.status).toBe(404);

    const deleted = await request(app).delete(`/api/v1/expenses/${id}`).set("Authorization", `Bearer ${first.token}`);
    expect(deleted.status).toBe(200);
  });
});
