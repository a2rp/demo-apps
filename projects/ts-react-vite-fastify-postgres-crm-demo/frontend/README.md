# CRM Demo Frontend

A small React and TypeScript app for viewing and adding contacts. The frontend calls the Fastify API through the Vite development proxy.

## Requirements

- Node.js 20 or newer
- npm

## Install

Run this from the `ts-react-vite-fastify-postgres-crm-demo` project root:

```sh
npm install
```

## Run locally

Configure and start the backend first. Follow the setup instructions in [`../backend/README.md`](../backend/README.md), including its PostgreSQL connection and migration steps.

Start the frontend from the `ts-react-vite-fastify-postgres-crm-demo` project root:

```sh
npm run dev --workspace @crm-demo/frontend
```

Open the local URL printed by Vite. The Vite proxy forwards `/api` and `/health` requests to `http://127.0.0.1:3000`.

## Available commands

Run these from the `ts-react-vite-fastify-postgres-crm-demo` project root:

```sh
npm run build --workspace @crm-demo/frontend
npm run lint --workspace @crm-demo/frontend
```

The app currently lists contacts and lets you add a contact with a name, email, and optional phone number. Contact data is stored by the backend in PostgreSQL.
