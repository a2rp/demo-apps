# CRM Demo API

The backend is a small TypeScript API that demonstrates the requested server-side stack: Fastify, PostgreSQL, raw SQL migrations, and a modular monolith structure. It implements a basic contacts vertical slice so the API can be run and tested without building the full CRM product.

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL running locally or reachable through a connection URL

## Install

From this directory, install the backend dependencies:

```sh
npm install
```

Create a PostgreSQL database named `crm_demo` before running migrations. For example, if PostgreSQL command-line tools are available:

```sh
createdb crm_demo
```

## Configure environment

The API reads these variables from the process environment:

| Variable       | Default     | Purpose                                                                     |
| -------------- | ----------- | --------------------------------------------------------------------------- |
| `PORT`         | `3000`      | HTTP port; must be an integer from 1 to 65535                               |
| `HOST`         | `127.0.0.1` | Network interface for the API server                                        |
| `DATABASE_URL` | none        | PostgreSQL connection string; required for migrations and contact endpoints |

Copy `.env.example` to `.env` if you do not already have a local `.env` file. Replace `DATABASE_URL` with the complete connection URI from your PostgreSQL provider. The app loads `.env` automatically, and `.env` is ignored by Git. In PowerShell, you can also set the value for the current terminal session:

```powershell
$env:PORT = "3000"
$env:HOST = "127.0.0.1"
$env:DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/crm_demo"
```

The backend uses the full `DATABASE_URL`; a Supabase project name and password by themselves are not enough to connect. Use the host, port, database, username, password, and SSL options from the provider connection URI. Do not commit credentials.

## Run locally

Apply pending SQL migrations:

```sh
npm run migrate
```

Start the development server with file watching:

```sh
npm run dev
```

The server listens at `http://127.0.0.1:3000` by default. The health endpoint can be checked without a database connection; contact endpoints require PostgreSQL and the migration to be available.

For a production-style local run, build and start the compiled server:

```sh
npm run build
npm start
```

Keep the same environment variables set in the terminal used to start the server.

## API

### Health check

`GET /health`

Response:

```json
{
  "status": "ok"
}
```

### List contacts

`GET /api/contacts`

Returns contacts ordered newest first:

```json
{
  "data": [
    {
      "id": "1",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "phone": null,
      "created_at": "2026-12-17T10:00:00.000Z"
    }
  ]
}
```

### Create a contact

`POST /api/contacts`

Request body:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "phone": "+1 555 0100"
}
```

`name` and `email` are required. `phone` is optional. The request schema rejects extra fields, blank names, invalid email addresses, and values over their configured length limits. The service trims names and phone numbers and lowercases email addresses before storing them.

The endpoint returns the created contact in a `data` object with status `201`. Invalid request bodies return `400`; an email already in use returns `409`.

## Database and migrations

The first migration creates the `contacts` table with an identity primary key, unique email, optional phone, and creation timestamp. Migrations are plain `.sql` files in `migrations/`, applied in filename order by `npm run migrate`.

The migration runner records applied filenames in `schema_migrations` and skips them on later runs. Each new migration is executed inside a transaction. Add schema changes as a new numbered SQL file; do not edit a migration that has already been applied to a shared database.

The contact repository uses parameterized PostgreSQL queries through `pg`; the app does not use an ORM.

## Project structure

```text
backend/
├── migrations/                 # Raw PostgreSQL migrations
├── src/
│   ├── config/env.ts           # Process environment validation
│   ├── db/                     # PostgreSQL pool and migration runner
│   ├── modules/contacts/       # Schema, routes, controller, service, repository
│   ├── app.ts                  # Fastify app factory and route registration
│   └── server.ts               # HTTP server entry point
├── tests/                      # Fastify injection tests
└── package.json                # Scripts and dependencies
```

The contacts request flow is `route → controller → service → repository`. This keeps HTTP handling, business rules, and SQL access in separate, small modules while staying within one backend application.

## Quality checks

Run the backend checks from this directory:

```sh
npm test
npm run typecheck
npm run lint
npm run format:check
npm run build
```

`npm run format` applies the configured Prettier style. Tests use Vitest and Fastify's in-process request injection, so the current health and request-validation tests do not require a running PostgreSQL database.

## Scope

This is an educational stack demo. It currently provides health checking and basic contact creation/listing only; authentication, authorization, contact updates/deletion, pagination, and production deployment configuration are outside this demo's scope.
