# Task Tracker API ![Node](https://img.shields.io/badge/node-26-339933) ![NestJS](https://img.shields.io/badge/nestjs-12-e0234e) ![PostgreSQL](https://img.shields.io/badge/postgresql-18-336791) ![TypeORM](https://img.shields.io/badge/typeorm-1-fe0803)

Backend of a task tracker for engineering projects: projects, tasks, file attachments, comments.

The infrastructure layer is complete. The application and API layers are contracts: every
endpoint is routed, validated and documented. Token verification is not implemented, so a
running instance answers `401` without a token and `501 NOT_IMPLEMENTED` with one; validation
and the use-case stubs behind it are exercised by the tests, which sign a user in.

## Prerequisites

- Docker with Compose v2

## Quick start

```sh
./script/setup
```

It creates `.env` with generated passwords, builds the image, starts PostgreSQL, applies the
migrations, loads the demo data and starts the API.

- Swagger UI: http://localhost:3000/docs
- OpenAPI document: http://localhost:3000/docs/openapi.json
- Health check: http://localhost:3000/api/health

Without a POSIX shell, copy `.env.example` to `.env`, fill in the two passwords and run
`docker compose up --build`.

## Configuration

Read from `.env` by Compose and handed to the containers.

- `APP_PORT` - host port the API is published on, bound to `127.0.0.1`
- `CORS_ORIGINS` - comma-separated origins of browser clients; empty allows none
- `SWAGGER_ENABLED` - `true` serves Swagger UI and the OpenAPI document; off by default
- `ATTACHMENT_MAX_SIZE_BYTES` - upload size limit, 25 MB by default

Uploaded files live in the `storage-data` volume, mounted at `/app/storage`. Outside Compose
`STORAGE_PATH` sets the folder, `storage` in the project by default.

### Database

- `POSTGRES_PASSWORD` - password of the PostgreSQL superuser, used only to initialise the server
- `DATABASE_NAME` - application database; `<name>_test` is created next to it for the tests
- `DATABASE_USER` / `DATABASE_PASSWORD` - role the API connects as; it owns both databases and is not a superuser

## Running

```sh
docker compose up --build
docker compose down
docker compose down --volumes
```

`down --volumes` also drops the database.

## Migrations

Applied by the `migrate` service on every `up`, before the API starts.

```sh
docker compose run --rm migrate
docker compose run --rm migrate npm run migration:revert
```

One migration per table, in `src/infrastructure/persistence/migrations`. A new one is a class
built with the TypeORM `Table` API and listed in `index.ts`.

## Seeders

Loaded by the `seed` service after the migrations. Running it again adds and overwrites nothing.

```sh
docker compose run --rm seed
```

The demo data is two projects (`BRIDGE`, `HVAC`), three users, six tasks, two attachments and
three comments.

## Quality

```sh
./script/check
./script/test
./script/test test/api
```

`check` runs the formatter check, the linter, the type checker and the tests. The tests run
against a real PostgreSQL in the `<name>_test` database.

## Architecture

Clean Architecture in four layers; a layer imports only the layers listed for it.

| Layer | Folder | Holds | May import |
| --- | --- | --- | --- |
| Domain | `src/domain` | Entities and their enumerations | nothing |
| Application | `src/application` | Service contracts, DTOs, repository, storage and unit-of-work ports, error codes | domain |
| Infrastructure | `src/infrastructure` | TypeORM entities, repositories, migrations, seed, file storage | application, domain |
| API | `src/api` | Controllers, request DTOs, response serializers, validation, error mapping, OpenAPI | application, domain |
| Config | `src/config` | Environment schema and typed settings | nothing |

`src/app.module.ts` is the composition root. `src/config` validates the environment at start and
stops the process with the list of invalid keys; infrastructure and API read their settings from
it. Each layer has one Nest module, so `@nestjs/common` is the only package the application
layer imports.

- **Dependency rule.** The linter rejects an import that crosses a layer in the wrong
  direction (`.oxlintrc.json`), so the table above is checked on every run of `script/check`.
- **Contracts.** A service or a repository contract is an abstract class. It is the type the
  consumer depends on and the injection token at once, so no string tokens are needed.
- **Unimplemented use cases.** Each service contract is bound to a placeholder that throws
  `NotImplementedError`. Controllers are final: they validate, call the contract and wrap the
  result. Implementing a use case is a new class and one changed binding in
  `application.module.ts`.
- **Persistence model.** TypeORM entities live in the infrastructure layer and implement the
  domain interfaces, so the compiler keeps the two in step and the domain stays free of
  decorators. An entity declares its whole table: columns, keys, constraints and indexes.
- **Transactions.** The application layer owns the boundary through the `UnitOfWork` port:
  repository calls made inside `unitOfWork.run(...)` commit or roll back together. The TypeORM
  implementation keeps the transaction in `AsyncLocalStorage`, and every repository takes its
  entity manager from there, so a repository method has no transaction parameter.
- **Constraint errors.** A repository translates the constraint violations it expects
  (a taken project key, an assignee outside the project) into application errors with a
  stable code, so for these rules the database is where concurrent requests cannot both pass.
- **Rules the schema cannot hold.** "A project keeps at least one owner" spans rows, so it is
  a use-case check inside a unit of work that first calls `ProjectRepository.findByIdForUpdate`:
  the row lock makes membership changes of one project run one at a time.
- **Authentication.** The contract declares JWT Bearer. `BearerAuthGuard` extracts the token
  and hands it to the `Authenticator` port, which is not implemented: a request without a
  token answers `401`, a request with one answers `501`.
- **Files.** Multer streams an upload to `storage/tmp`, so a file is never held in memory.
  The use case gets the path of the staged file and hands it to the `FileStorage` port;
  `LocalFileStorage` streams it to `storage/attachments/<key>`. The staged file is removed
  when the request ends, whatever its outcome.
- **Responses.** A controller returns what the service gave it; `ResponseSerializerInterceptor`
  turns it into the serializer class named in `@ApiData` / `@ApiPage` and drops every field
  the serializer does not expose. The same class is the response schema in OpenAPI, so the
  documented shape and the sent one cannot differ. Request DTOs describe and clean the input.
- **API surface.** A success is `{ data }` or `{ data, meta }`, a failure is
  `{ error: { code, message, details } }`. `error-catalog.ts` maps every error code to its
  HTTP status and to the description shown in Swagger.

### Database

```mermaid
erDiagram
  users ||--o{ project_members : "is a member"
  projects ||--o{ project_members : has
  projects ||--o{ tasks : contains
  project_members |o--o{ tasks : "is assigned"
  users |o--o{ tasks : created
  tasks ||--o{ task_attachments : carries
  tasks ||--o{ task_comments : "is discussed in"
  users |o--o{ task_attachments : uploaded
  users |o--o{ task_comments : wrote
```

- **Keys.** UUIDv7 generated by PostgreSQL 18 (`uuidv7()`): safe to expose in URLs and
  ordered by creation time, which keeps index inserts local.
- **Assignee.** `tasks (project_id, assignee_id)` references
  `project_members (project_id, user_id)`, so a task can be assigned only to a member of its
  own project. Removing a member runs `ON DELETE SET NULL (assignee_id)`: the tasks stay and
  become unassigned.
- **Delete behaviour.** Rows that mean nothing without their parent cascade (members, tasks,
  attachments and comments of a project). Author columns (`created_by_id`, `author_id`,
  `uploaded_by_id`) are set to null, so history survives a deleted account.
- **Attachments.** `name` is the file name as uploaded, `slug` its URL-safe form and
  `version` counts the uploads of one slug to a task, unique as `(task_id, slug, version)`.
  Everything else about a file (content type, size, storage key) is in `meta_data jsonb`, so
  a new property of a file needs no migration.
- **Input cleanliness.** Trimming and non-blank rules are the job of the request DTOs. The
  database checks only what protects integrity: value sets, the project key format, a
  lower-case e-mail behind its unique constraint.
- **Status and role.** `varchar` with a `CHECK` listing the values, not a native enum: a row
  reads without the application and changing the set is an ordinary migration.
- **Deadline.** A `date`, because a deadline is a calendar day and has no time zone.
- **Indexes.** One per foreign key and per list query: tasks by `(project_id, due_date, id)`
  for the default list, `(project_id, status, due_date)` and `(project_id, assignee_id)` for
  the filters; attachments and comments by `(task_id, created_at)`.
- **Migrations.** One per table, written with the TypeORM `Table` API and explicit constraint
  names (`<table>_<columns>_<kind>`); `synchronize` is off. A test fails when the migrated
  schema and the entities disagree on a column, a key, an index or a constraint name. The
  seeder is idempotent.
