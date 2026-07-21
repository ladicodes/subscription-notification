const request = require("supertest");
const app = require("../src/app");
const { registerUser } = require("./helpers/auth");

const addDays = (days) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString();
};

const subscriptionPayload = (days, overrides = {}) => ({
  name: `Renewal ${days}`,
  provider: "Provider",
  amount: 1000,
  currency: "NGN",
  billingCycle: "monthly",
  renewalDate: addDays(days),
  category: "tools",
  reminderDays: [7, 3, 1, 0],
  ...overrides
});

describe("notifications", () => {
  test("generates due renewal notifications, prevents duplicates, ignores cancelled subscriptions, and supports read/delete", async () => {
    const first = await registerUser();
    const second = await registerUser();
    for (const days of [7, 3, 1, 0]) {
      await request(app).post("/api/v1/subscriptions").set("Authorization", `Bearer ${first.token}`).send(subscriptionPayload(days));
    }
    await request(app).post("/api/v1/subscriptions").set("Authorization", `Bearer ${first.token}`).send(subscriptionPayload(7, { name: "Cancelled", status: "cancelled" }));

    const generated = await request(app).post("/api/v1/notifications/generate-renewal-alerts").set("Authorization", `Bearer ${first.token}`);
    expect(generated.status).toBe(200);
    expect(generated.body.data.generatedCount).toBe(4);

    const duplicate = await request(app).post("/api/v1/notifications/generate-renewal-alerts").set("Authorization", `Bearer ${first.token}`);
    expect(duplicate.body.data.generatedCount).toBe(0);

    const list = await request(app).get("/api/v1/notifications").set("Authorization", `Bearer ${first.token}`);
    expect(list.body.data.items).toHaveLength(4);
    expect(list.body.data.unreadCount).toBe(4);

    const id = list.body.data.items[0]._id;
    const stolen = await request(app).patch(`/api/v1/notifications/${id}/read`).set("Authorization", `Bearer ${second.token}`);
    expect(stolen.status).toBe(404);

    const read = await request(app).patch(`/api/v1/notifications/${id}/read`).set("Authorization", `Bearer ${first.token}`);
    expect(read.body.data.notification.read).toBe(true);

    const all = await request(app).patch("/api/v1/notifications/read-all").set("Authorization", `Bearer ${first.token}`);
    expect(all.status).toBe(200);

    const deleted = await request(app).delete(`/api/v1/notifications/${id}`).set("Authorization", `Bearer ${first.token}`);
    expect(deleted.status).toBe(200);
  });
});
