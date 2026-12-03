# Task Tracker API ![Node](https://img.shields.io/badge/node-26-339933) ![NestJS](https://img.shields.io/badge/nestjs-12-e0234e) ![PostgreSQL](https://img.shields.io/badge/postgresql-18-336791) ![TypeORM](https://img.shields.io/badge/typeorm-1-fe0803)

Backend of a task tracker for engineering projects: projects, tasks, file attachments, comments.

Every layer is implemented: a running instance with the demo data can be tried end to end
from Swagger UI.

## Prerequisites

- Docker with Compose v2

## Quick start

```sh
docker compose up --build -d --wait
docker compose exec app npm run seed
```

Two containers, `app` and `db`. The API applies the migrations on start; `seed` loads the demo
data. Settings come from `.env.example`, which holds local defaults; a `.env` next to it
overrides them.

- Swagger UI: http://localhost:3000/docs
- OpenAPI document: http://localhost:3000/docs/openapi.json
- Health check: http://localhost:3000/api/health

To try it in Swagger UI: call `POST /api/auth/demo-login` with a seeded email, press
**Authorize** and paste `accessToken`. Every versioned endpoint needs the `X-API-Version: 1`
header; Swagger UI sends it. Seeded users:

- `olena.kovalenko@example.com` - owner of `BRIDGE`, member of `HVAC`
- `taras.melnyk@example.com` - owner of `HVAC`, member of `BRIDGE`
- `iryna.bondar@example.com` - member of `BRIDGE`

## Configuration

Defaults in `.env.example`, overridden by `.env`. The passwords and `JWT_SECRET` there are for
a local run only.

- `APP_PORT` - host port the API is published on, bound to `127.0.0.1`
- `CORS_ORIGINS` - comma-separated origins of browser clients; empty allows none
- `SWAGGER_ENABLED` - `true` serves Swagger UI and the OpenAPI document; off by default
- `ATTACHMENT_MAX_SIZE_BYTES` - upload size limit, 25 MB by default

### Auth

- `JWT_SECRET` - HMAC key of the access tokens, at least 32 characters
- `JWT_TTL_SECONDS` - lifetime of an access token, 1 hour by default
- `DEMO_LOGIN_ENABLED` - `true` serves `POST /api/auth/demo-login`, sign-in by email only; off by default

### Storage

Uploaded files live in the `storage-data` volume, mounted at `/app/storage`. Outside Compose
`STORAGE_PATH` sets the folder, `storage` in the project by default.

### Database

- `POSTGRES_PASSWORD` - password of the PostgreSQL superuser, used only to initialise the server
- `DATABASE_NAME` - application database; `<name>_test` is created next to it for the tests
- `DATABASE_USER` / `DATABASE_PASSWORD` - role the API connects as; it owns both databases and is not a superuser

## Running

```sh
docker compose up --build -d
docker compose restart app
docker compose logs --follow app
docker compose exec app sh
docker compose down
docker compose down --volumes
```

`src` and `test` are mounted into `app`, which builds them on start: `restart app` picks up a
code change, `up --build` a change of `package.json` or a config file. `down --volumes` also
drops the database and the uploaded files.

## Migrations

Applied by the `app` container on every start, before the API listens.

```sh
docker compose exec app npm run migration:run
docker compose exec app npm run migration:revert
```

One migration per table, in `src/infrastructure/persistence/migrations`. A new one is a class
built with the TypeORM `Table` API and listed in `index.ts`.

## Seeders

```sh
docker compose exec app npm run seed
```

Two projects (`BRIDGE`, `HVAC`), three users, six tasks, two attachments and three comments.
Running it again adds and overwrites nothing.

## Quality

```sh
docker compose exec app npm test
docker compose exec app npm test -- test/api
docker compose exec app npm run lint
docker compose exec app npm run typecheck
docker compose exec app npm run format:check
```

The tests run against a real PostgreSQL in the `<name>_test` database, which they reset on
every run.

## Architecture

Clean Architecture: dependencies point inwards, and the linter rejects an import that points
the other way (`.oxlintrc.json`). `src/app.module.ts` wires the layers together.

```mermaid
flowchart LR
  api["<b>API</b> · src/api<br/>controllers, request DTOs, serializers"]
  infrastructure["<b>Infrastructure</b> · src/infrastructure<br/>TypeORM, migrations, JWT, file storage"]
  application["<b>Application</b> · src/application<br/>services, ports, error codes"]
  domain["<b>Domain</b> · src/domain<br/>entities"]
  config["<b>Config</b> · src/config<br/>validated environment"]
  api --> application
  infrastructure --> application
  application --> domain
  api --> config
  infrastructure --> config
```

- **Contracts.** A service or a repository is an abstract class: the type its consumer depends
  on and its injection token at once (`Abstract*Service` → `*Service`).
- **Controllers.** Validate, call the service, return its result. `@Serialize` names the
  response class; an interceptor wraps it in `{ data }` or `{ data, meta }`.
- **Access.** `ProjectAccess` checks membership and role. What a user cannot see answers `404`,
  not `403`, so its existence does not leak.
- **Transactions.** The `UnitOfWork` port runs on `@nestjs-cls/transactional`; repositories take
  the entity manager from `TransactionHost`.
- **Integrity.** The database guards what it can, and `ConstraintErrorsInterceptor` maps a
  violated constraint to an error code. "A project keeps an owner" is checked under a row lock.
- **Auth.** JWT Bearer, HS256, `@nestjs/jwt`. Tokens come from the demo sign-in.
- **Files.** An upload streams to disk, never to memory, and is stored under a random key with
  its SHA-256. Deleting a row removes its files.
- **Errors.** One shape, `{ error: { code, message, details } }`; `error-catalog.ts` maps each
  code to its HTTP status and its Swagger description.
- **Imports.** `#application/...` is a Node subpath import (`package.json`): `src` for
  TypeScript and Vitest through the `source` condition, `dist` for Node.

### Database

```mermaid
erDiagram
  users ||--o{ project_members : "is a member"
  projects ||--o{ project_members : has
  projects ||--o{ tasks : contains
  project_members |o--o{ tasks : "is assigned"
  users |o--o{ tasks : created
  tasks ||--o{ attachments : carries
  attachments ||--|{ attachment_versions : "has versions"
  tasks ||--o{ comments : "is discussed in"
  users |o--o{ attachment_versions : uploaded
  users |o--o{ comments : wrote
```

- **Keys.** UUIDv7 from PostgreSQL 18 (`uuidv7()`): safe in URLs and ordered by time.
- **Assignee.** `tasks (project_id, assignee_id)` references `project_members`, so only a member
  of the same project can be assigned. Removing a member unassigns their tasks.
- **Deletes.** Children cascade with their parent; author columns become null, so history
  outlives an account.
- **Attachments.** `attachments` is a document of a task, `attachment_versions` its immutable
  uploads numbered from 1. Extras that differ per file go to `metadata jsonb`.
- **Types.** Status and role are `varchar` with a `CHECK`; a deadline is a `date`.
- **Naming.** `SnakeCaseNamingStrategy` derives column, key and index names
  (`<table>_<columns>_<kind>`), so entities carry none; migrations spell them out.
- **Migrations.** One per table, `synchronize` off. A test fails when the migrated schema and
  the entities disagree on a column, a key, an index or a constraint name.
