process.env.NODE_ENV = "test";
process.env.PORT = "5000";
process.env.DATABASE_URL = "postgres://subpilot:test@localhost:5432/subpilot_test";
process.env.JWT_SECRET = "test-secret-with-enough-length";
process.env.JWT_EXPIRES_IN = "7d";
process.env.CLIENT_URL = "http://localhost:3000";
process.env.CORS_ALLOWED_ORIGINS = "http://localhost:3000";
process.env.RATE_LIMIT_WINDOW_MS = "900000";
process.env.RATE_LIMIT_MAX_REQUESTS = "1000";
process.env.COOKIE_NAME = "subpilot_token";
process.env.COOKIE_SECURE = "false";
process.env.COOKIE_SAME_SITE = "lax";

jest.setTimeout(60000);

const { DataType, newDb } = require("pg-mem");
const { setPool, query, schemaSql } = require("../src/config/database");

let pool;

beforeAll(async () => {
  const db = newDb({ autoCreateForeignKeyIndices: true });
  db.public.registerFunction({
    name: "char_length",
    args: [DataType.text],
    returns: DataType.integer,
    implementation: (value) => value.length
  });
  const adapter = db.adapters.createPg();
  pool = new adapter.Pool();
  setPool(pool);
  await query(schemaSql);
});

beforeEach(async () => {
  await query("DELETE FROM notifications");
  await query("DELETE FROM budgets");
  await query("DELETE FROM expenses");
  await query("DELETE FROM subscriptions");
  await query("DELETE FROM users");
});

afterAll(async () => {
  await pool.end();
});
