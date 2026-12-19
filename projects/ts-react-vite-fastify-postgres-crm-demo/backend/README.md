# CRM Demo API

This backend is a small TypeScript API that demonstrates Fastify, PostgreSQL, raw SQL migrations, and a modular monolith structure. Its contacts feature supports listing, pagination, creation, editing, and deletion. It is a learning demo, not a complete CRM product.

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL running locally or reachable through a connection URL

## Install

Run these commands from the `backend` directory:

```sh
npm install
```

Create a PostgreSQL database named `crm_demo` before running migrations. For example, if PostgreSQL command-line tools are installed:

```sh
createdb crm_demo
```

## Configure environment

The API reads these variables from the process environment:

| Variable       | Default     | Purpose                                                                  |
| -------------- | ----------- | ------------------------------------------------------------------------ |
| `PORT`         | `3000`      | HTTP port, from 1 to 65535                                               |
| `HOST`         | `127.0.0.1` | Network interface for the API server                                     |
| `DATABASE_URL` | none        | PostgreSQL connection URL, required for migrations and contact endpoints |

Copy `.env.example` to `.env` if you do not have a local environment file. Set `DATABASE_URL` to the full PostgreSQL connection URL from your provider. The app loads `.env` automatically, and `.env` is ignored by Git. In PowerShell, you can also set variables for the current terminal session:

```powershell
$env:PORT = "3000"
$env:HOST = "127.0.0.1"
$env:DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/crm_demo"
```

A Supabase project name and password by themselves are not enough to connect. Use the host, port, database, username, password, and SSL options from the provider connection details. Do not commit credentials.

## Run locally

Apply pending SQL migrations:

```sh
npm run migrate
```

Start the development server:

```sh
npm run dev
```

The server listens at `http://127.0.0.1:3000` by default. `GET /health` works without a database connection. Contact endpoints require PostgreSQL and the migration to be available.

For a production-style local run:

```sh
npm run build
npm start
```

Keep the same environment variables set in the terminal used to start the server.

## API

All contact endpoints use JSON except `DELETE`, which returns an empty response with status `204`.

### Health check

`GET /health`

```json
{
  "status": "ok"
}
```

### List contacts

`GET /api/contacts?page=1&pageSize=10`

Both query parameters are optional. `page` starts at 1. `pageSize` defaults to 10 and accepts values from 1 to 100. Contacts are ordered newest first, with the ID as a stable tie-breaker.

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
  ],
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

An empty contacts list has `data: []` and `totalPages: 0`.

### Create a contact

`POST /api/contacts`

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "phone": "+1 555 0100"
}
```

`name` and `email` are required. `phone` is optional. The request schema rejects extra fields, blank names, invalid email addresses, and values over their configured length limits. The service trims names and phone numbers and lowercases email addresses before storing them. A successful request returns `{ "data": contact }` with status `201`.

### Update a contact

`PATCH /api/contacts/:id`

Use the same body fields as contact creation. `name` and `email` are required, and `phone` is optional. An empty or omitted phone is stored as `null`. A successful request returns `{ "data": contact }` with status `200`.

### Delete a contact

`DELETE /api/contacts/:id`

A successful request returns status `204` with no response body.

### Errors

- `400` for invalid request bodies, IDs, or pagination values
- `404` when the requested contact does not exist
- `409` when the email address is already used by another contact

Error responses use this shape:

```json
{
  "error": {
    "message": "Contact was not found."
  }
}
```

## Database and migrations

The initial migration creates the `contacts` table with an identity primary key, unique email, optional phone, and creation timestamp. Migrations are plain `.sql` files in `migrations/`, applied in filename order by `npm run migrate`.

The migration runner records applied filenames in `schema_migrations` and skips them on later runs. Each migration runs inside a transaction. Add schema changes as a new numbered SQL file. Do not edit a migration that has already been applied to a shared database.

The contact repository uses parameterized PostgreSQL queries through `pg`. The app does not use an ORM.

## Project structure

```text
backend/
|-- migrations/                 Raw PostgreSQL migrations
|-- src/
|   |-- config/env.ts            Process environment validation
|   |-- db/                      PostgreSQL pool and migration runner
|   |-- modules/contacts/        Schemas, routes, controller, service, repository
|   |-- app.ts                   Fastify app factory and route registration
|   `-- server.ts                HTTP server entry point
|-- tests/                       Fastify injection tests
`-- package.json                 Scripts and dependencies
```

The contacts request flow is `route -> controller -> service -> repository`. This keeps HTTP handling, business rules, and SQL access in separate modules within one backend application.

## Quality checks

Run these commands from the backend directory:

```sh
npm test
npm run typecheck
npm run lint
npm run format:check
npm run build
```

Tests use Vitest and Fastify's in-process request injection. Contact route tests mock the service layer, so they do not require a running PostgreSQL database.

## Scope

This demo shows a basic full-stack contacts workflow and the selected technologies. It does not yet include named user authentication, roles and permissions, per-user data scoping, audit logging, or production deployment configuration.
