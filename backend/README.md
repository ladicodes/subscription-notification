# SubPilot AI Backend

SubPilot AI is a personal finance and subscription intelligence API for accounts, subscriptions, renewal alerts, expenses, budgets, dashboard summaries, and deterministic financial insights.

## Technology Stack

- Node.js and Express
- PostgreSQL using the `pg` driver
- CommonJS modules
- JWT authentication with bearer tokens and HTTP-only cookies
- bcryptjs password hashing
- dotenv, cors, helmet, morgan, cookie-parser, express-rate-limit
- Zod request validation
- Jest, Supertest, and pg-mem for isolated database tests

## Architecture

Routes define URLs and middleware only. Controllers translate HTTP requests and responses. Services contain business logic, calculations, ownership checks, and parameterized SQL operations. PostgreSQL constraints enforce uniqueness and ownership relationships. Zod schemas validate body, params, and query values before controllers run.

## Folder Structure

```text
backend/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    schemas/
    services/
    utils/
    app.js
    server.js
  tests/
    helpers/
    setup.js
  .env.example
  jest.config.js
  package.json
```

## Setup

```bash
cd backend
npm install
cp .env.example .env
```

Set required values in `.env`:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgres://postgres:postgres@localhost:5432/subpilot
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
CORS_ALLOWED_ORIGINS=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
COOKIE_NAME=subpilot_token
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
```

The API creates required tables and indexes on startup if they do not already exist.

## Commands

```bash
npm run dev
npm start
npm test
npm run lint
npm run check
npm run test:coverage
```

## API Base URL

Local base URL: `http://localhost:5000/api/v1`

Health check: `GET /api/v1/health`

## Endpoint Summary

Auth:
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `PATCH /auth/me`

Subscriptions:
- `POST /subscriptions`
- `GET /subscriptions`
- `GET /subscriptions/summary`
- `GET /subscriptions/:subscriptionId`
- `PATCH /subscriptions/:subscriptionId`
- `DELETE /subscriptions/:subscriptionId`

Notifications:
- `POST /notifications/generate-renewal-alerts`
- `GET /notifications`
- `PATCH /notifications/:notificationId/read`
- `PATCH /notifications/read-all`
- `DELETE /notifications/:notificationId`

Expenses:
- `POST /expenses`
- `GET /expenses`
- `GET /expenses/summary`
- `GET /expenses/:expenseId`
- `PATCH /expenses/:expenseId`
- `DELETE /expenses/:expenseId`

Budgets:
- `PUT /budgets/current`
- `GET /budgets/current`
- `GET /budgets/current/summary`

Dashboard and insights:
- `GET /dashboard`
- `GET /insights`

## Authentication

Login and registration return a JWT in the JSON response and set the same token as an HTTP-only cookie. Protected endpoints accept either `Authorization: Bearer <token>` or the configured auth cookie.

All successful responses use:

```json
{ "success": true, "message": "Readable message", "data": {} }
```

All errors use:

```json
{ "success": false, "message": "Readable error message", "errors": [] }
```

## Frontend Integration

The Next.js frontend should define:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Login with cookie support:

```js
const response = await fetch(
  `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/login`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify({
      email,
      password
    })
  }
);
```

Authenticated request:

```js
const response = await fetch(
  `${process.env.NEXT_PUBLIC_API_URL}/api/v1/dashboard`,
  {
    credentials: "include",
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);
```

CORS origins are read from `CORS_ALLOWED_ORIGINS`, support comma-separated values, and allow credentials.

## Deployment Notes

This backend is ready for Render, Railway, or similar platforms. Configure `PORT`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, and cookie settings through environment variables. Use `npm start` as the production command. In production, set `COOKIE_SECURE=true` and use HTTPS origins only.

## Known Limitations

Renewal alert generation is scheduler-ready but no cron process is started automatically. Insights are deterministic financial insights, not external AI-generated analysis. Timezone handling normalizes dates to UTC day boundaries where practical; deeper per-timezone calendar behavior can be added later if product requirements need it.
