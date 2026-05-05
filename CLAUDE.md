# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Project

This is a production-grade Next.js full-stack application using the Pages Router architecture.

The project is designed as a reusable and maintainable web application foundation with:

- PostgreSQL
- Docker-based local infrastructure
- authentication and authorization
- automated tests
- MVC architecture
- strong separation of concerns

## Commands

```bash
# Start dev server (also starts Docker services and runs migrations)
npm run dev

# Docker services
npm run services:up
npm run services:stop
npm run services:down

# Database migrations
npm run migrations:up
npm run migrations:create -- <migration-name>

# Run all tests
npm test

# Run a single test file
npx jest tests/integration/api/status/get.test.js

# Watch mode
npm run test:watch

# Linting and formatting
npm run lint:prettier:fix
npm run lint:eslint:check

# Interactive conventional commits
npm run commit
```

Requires Node 24 (see `.nvmrc`).

Tests run in-band (`--runInBand`) against real services — avoid mocking infrastructure whenever possible.

## Architecture

### MVC Structure

This project follows a non-co-located MVC architecture:

- `models/` — business logic and domain rules
- `pages/api/` — thin API route handlers (controllers)
- `pages/` + `components/` — UI layer
- `infra/` — infrastructure wiring (database connections, middleware, errors, migrations, utilities)

Keep business logic out of controllers.

Controllers should orchestrate requests and delegate logic to models/services.

### Database

- **PostgreSQL** is the primary database
- Database connection module: `infra/postgres.js`

### API Route Pattern

All API routes use `next-connect` with middleware from `infra/controller.js`:

```js
import controller from "infra/controller.js";

const handler = controller();

handler.get(async (req, res) => {
  // ...
});

export default handler;
```

### Error Handling

Use typed errors from `infra/errors.js`.

Examples:

```js
new NotFoundError();
new ValidationError();
new UnauthorizedError();
```

The controller middleware maps errors to HTTP responses.

Never return raw error objects directly from route handlers.

### Authorization

Authorization is feature-based.

Users may contain a `features` array such as:

```js
["read:user:self", "create:session"];
```

Authorization middleware pattern:

```js
authorization.canRequest(feature)(req, res, next);
```

Keep authorization logic centralized and reusable.

## Testing

This project follows TDD principles:

- write tests first whenever possible
- prefer real integration tests over mocks
- test behavior, not implementation details

Tests run against real services.

### Test File Structure

```txt
tests/integration/api/<resource>/<method>.test.js
tests/integration/_use-cases/
tests/unit/models/
```

### Describe Block Hierarchy

```js
describe("POST /api/sessions");

describe("Anonymous user");

test("With correct email and correct password");
test("With incorrect password");
```

Use scenario-based grouping.

### Test Setup Pattern

Prefer a single `beforeAll` per suite.

Avoid unnecessary `beforeEach`/`afterEach`.

Example:

```js
beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});
```

### Orchestrator Helpers

`tests/orchestrator.js` centralizes reusable test helpers.

Examples:

- `createUser(obj?)`
- `activateUser(user)`
- `createSession(user)`
- `addFeaturesToUser(user, features)`

Keep test setup utilities centralized and composable.

### API Calls

Use native `fetch` against the live application server:

```js
import webserver from "infra/webserver.js";

const response = await fetch(`${webserver.origin}/api/sessions`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(payload),
});
```

### Authenticated Requests

Authenticated requests pass the session token as a cookie:

```js
headers: {
  Cookie: `session_id=${sessionObject.token}`;
}
```

### Error Assertions

Always validate:

- HTTP status code
- complete response body structure

Example:

```js
expect(response.status).toBe(401);

expect(responseBody).toEqual({
  name: "UnauthorizedError",
  message: responseBody.message,
  action: responseBody.action,
  status_code: 401,
});
```

### Success Assertions

Validate response structure first, then validate dynamic values separately:

```js
expect(responseBody).toEqual({
  id: responseBody.id,
  created_at: responseBody.created_at,
});

expect(uuidVersion(responseBody.id)).toBe(4);
expect(Date.parse(responseBody.created_at)).not.toBeNaN();
```

### Time-Sensitive Tests

Use fake timers for deterministic time-based behavior:

```js
jest.useFakeTimers({ now: someDate });
```

Restore real timers before real requests:

```js
jest.useRealTimers();
```

### Multi-Step Flows

Multi-step integration flows may share state through scoped variables inside `describe` blocks.

Keep flows explicit and easy to follow.

## Commits

Conventional commits are enforced via `commitlint`.

Preferred workflow:

```bash
npm run commit
```

Commit format:

```txt
type(scope): description
```

## Local Services

Environment variables are stored in `.env.development`.

Docker services are used for local development and tests.

Prefer keeping the local development environment reproducible and deterministic.

## Project Rules

Never modify:

- .next/
- node_modules/

without asking for confirmation first.

Ignore the following directories and files completely.
Do not read, modify, delete, index, watch, or generate files inside them.

Ignored paths:

- .next/\*\*
- node_modules/\*\*
- .swc/\*\*

Also ignore lockfiles unless explicitly requested:

- package-lock.json

After completing code changes, always run the following commands:

```bash
npm run lint:prettier:fix
npm run lint:eslint:check
```

If ESLint reports errors, fix only the errors automatically or manually as needed.

Ignore ESLint warnings unless explicitly asked to address them.
