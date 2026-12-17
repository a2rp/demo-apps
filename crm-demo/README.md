# CRM Demo

A small full-stack contacts app built to demonstrate the requested technologies in a working vertical slice.

## Stack

- TypeScript monorepo managed with npm workspaces
- React and Vite frontend
- Fastify backend organized as a modular monolith
- PostgreSQL accessed with parameterized raw SQL
- SQL migration files for schema setup
- Vitest, ESLint, and Prettier for quality checks

## Requirements

- Node.js 20 or newer
- npm
- A PostgreSQL database, local or hosted

## Install dependencies

Run from this directory:

```sh
npm install
```

## Configure the database

Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` to the full PostgreSQL connection URI from your provider. Keep `.env` private and do not commit it.

Apply the database migration:

```sh
npm run migrate --workspace @crm-demo/backend
```

The migration creates the contacts table. The migration runner records applied migration names and skips them on later runs.

## Run the app

Start the backend and frontend together:

```sh
npm run dev
```

Vite prints the frontend URL. The frontend forwards `/api` and `/health` requests to the Fastify server at `http://127.0.0.1:3000`.

The demo lets you list contacts and add a contact with a name, email, and optional phone number.

## API routes

- `GET /health` checks that the API is running.
- `GET /api/contacts` returns the contacts list.
- `POST /api/contacts` creates a contact. Name and email are required. Phone is optional.

## Quality checks

```sh
npm run build
npm run lint
npm test
npm run typecheck --workspace @crm-demo/backend
npm run format:check --workspace @crm-demo/backend
```

## Project layout

```text
crm-demo/
  backend/   Fastify API, PostgreSQL access, SQL migrations, and Vitest tests
  frontend/  React contacts interface and Vite configuration
```

Authentication, authorization, and the larger CRM modules are outside this basic demo's scope.
