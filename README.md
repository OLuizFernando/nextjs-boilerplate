# Next.js Boilerplate

A production-grade Next.js (Pages Router) starter kit. Not a tutorial — a real-world foundation you fork and extend.

## Stack

| Layer     | Technology                                |
| --------- | ----------------------------------------- |
| Framework | Next.js 16 (Pages Router), React 19       |
| Database  | PostgreSQL 16 via node-pg-migrate         |
| Auth      | bcryptjs, cookie-based sessions           |
| Email     | Nodemailer + Mailcatcher (dev)            |
| Styling   | Tailwind CSS 4                            |
| Testing   | Jest — integration-first, real services   |
| HTTP      | next-connect                              |
| Commits   | Husky + commitlint (conventional commits) |

## Getting started

```bash
# 1. Clone and install
git clone <repo-url> my-project && cd my-project
npm install

# 2. Configure environment
cp .env.example .env.development
# Defaults work for local development — edit only what you need

# 3. Start (spins up Docker, runs migrations, starts Next.js)
npm run dev
```

## Project structure

```txt
models/         Business logic and domain rules
pages/api/      Thin API route handlers (controllers)
pages/          UI pages
components/     Shared UI components
infra/          Database, errors, middleware, migrations
tests/          Integration and unit tests
```

This follows a non-co-located MVC pattern. Keep business logic out of controllers.

## Architecture

### API routes

All API routes use `next-connect` with shared middleware from `infra/controller.js`:

```js
import controller from "infra/controller.js";
import { createRouter } from "next-connect";

export default createRouter()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(controller.canRequest("read:thing"), getHandler)
  .handler(controller.errorHandlers);
```

### Error handling

Use typed errors from `infra/errors.js`. The controller middleware maps them to HTTP responses automatically.

```js
import { NotFoundError, ValidationError } from "infra/errors";

throw new NotFoundError({
  message: "Post not found.",
  action: "Check the id.",
});
```

### Authentication and authorization

Users have a `features` array such as `["create:session", "read:session", "update:user"]`.

A new user starts with `["read:activation_token"]`. After clicking the activation email link they receive their full feature set.

Guard API routes with `controller.canRequest(feature)`. Check authorization in models with `authorization.can(user, feature)`.

Add new features to `availableFeatures` in `models/authorization.js`.

## Database migrations

```bash
# Create a new migration
npm run migrations:create -- my-migration-name

# Run pending migrations
npm run migrations:up

# Dry run (preview SQL)
npm run migrations:up:dry
```

Migrations live in `infra/migrations/`. They run automatically on `npm run dev`.

## Email

In development, [Mailcatcher](https://mailcatcher.me/) intercepts all outgoing email. Open `http://localhost:1080` to browse sent emails.

In production, configure a real SMTP provider via the `EMAIL_SMTP_*` environment variables and set `EMAIL_FROM` to your sender address.

## Testing

Tests run against real services (Postgres + Mailcatcher), not mocks. This catches integration bugs that mocks miss.

```bash
# Run all tests
npm test

# Run a single test file
npx jest tests/integration/api/posts/get.test.js

# Watch mode
npm run test:watch
```

Test file structure:

```txt
tests/integration/api/<resource>/<method>.test.js
tests/integration/_use-cases/
tests/unit/models/
```

## Example feature: posts

`models/post.js`, `pages/api/posts/index.js`, and `pages/posts/index.js` are a complete reference implementation of a simple CRUD feature. Study them to understand the patterns, then delete or replace them when building your domain.

To remove the example feature:

```bash
git rm models/post.js pages/api/posts/index.js pages/posts/index.js \
       infra/migrations/1762000000000_create-posts.js \
       tests/integration/api/posts/get.test.js \
       tests/integration/api/posts/post.test.js
```

Then remove `"create:post"` and `"read:post:self"` from `models/authorization.js` and `models/activation.js`.

## Environment variables

| Variable                      | Purpose                                 | Default                 |
| ----------------------------- | --------------------------------------- | ----------------------- |
| `POSTGRES_HOST`               | Postgres host                           | `localhost`             |
| `POSTGRES_PORT`               | Postgres port                           | `5432`                  |
| `POSTGRES_USER`               | Postgres user                           | `local_user`            |
| `POSTGRES_DB`                 | Postgres database                       | `local_db`              |
| `POSTGRES_PASSWORD`           | Postgres password                       | `local_password`        |
| `DATABASE_URL`                | Full Postgres connection string         | computed                |
| `APP_URL`                     | Public origin used in emails and links  | `http://localhost:3000` |
| `NEXT_PUBLIC_APP_NAME`        | Page title                              | `My App`                |
| `NEXT_PUBLIC_APP_DESCRIPTION` | Meta description                        | `A Next.js application` |
| `EMAIL_FROM`                  | Sender address for transactional emails | `noreply@localhost`     |
| `EMAIL_SMTP_HOST`             | SMTP host                               | `localhost`             |
| `EMAIL_SMTP_PORT`             | SMTP port                               | `1025`                  |
| `EMAIL_SMTP_USER`             | SMTP username                           | _(empty)_               |
| `EMAIL_SMTP_PASSWORD`         | SMTP password                           | _(empty)_               |
| `EMAIL_HTTP_HOST`             | Mailcatcher UI host (dev)               | `localhost`             |
| `EMAIL_HTTP_PORT`             | Mailcatcher UI port (dev)               | `1080`                  |

## How to customize

1. Set `NEXT_PUBLIC_APP_NAME` and `NEXT_PUBLIC_APP_DESCRIPTION` to match your product.
2. Set `APP_URL` to your production domain.
3. Configure a real SMTP provider via `EMAIL_FROM` and `EMAIL_SMTP_*`.
4. Add your domain models following the pattern in `models/post.js`.
5. Remove the example `posts` feature when you are ready (see above).

## CI/CD

Two GitHub Actions workflows run on every pull request:

- **linting.yaml** — Prettier, ESLint, commitlint
- **tests.yaml** — full Jest test suite against real services

Commits are enforced as [Conventional Commits](https://www.conventionalcommits.org/) via `commitlint`. Use `npm run commit` for an interactive prompt.
