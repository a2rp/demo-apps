# CRM Demo

A small, working full-stack contacts app. It demonstrates a TypeScript monorepo with a React interface, a Fastify REST API, and PostgreSQL persistence using raw SQL and migrations.

## App screenshots

The screenshots below show the React app's main page and its key interactions.

### Contacts page

Contact list, row actions, pagination, technology stack cards, and footer.

![CRM Demo contacts overview](docs/screenshots/contacts-overview.png)

### Contact details

![Contact details dialog](docs/screenshots/contact-details.png)

### Add a contact

![Add contact dialog](docs/screenshots/add-contact-dialog.png)

### Edit a contact

![Edit contact dialog](docs/screenshots/edit-contact-dialog.png)

### Delete confirmation

![Delete confirmation dialog](docs/screenshots/delete-confirmation.png)

### Pagination

The table supports changing page size and moving between result pages.

| Page 1                                                                     | Page 2                                                                      |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![Contacts pagination, first page](docs/screenshots/pagination-page-1.png) | ![Contacts pagination, second page](docs/screenshots/pagination-page-2.png) |

### Technology descriptions

![Technology description tooltip](docs/screenshots/technology-tooltip.png)

### Unknown route

![Not found page](docs/screenshots/not-found.png)

## Features

- List contacts with name, email, and optional phone number.
- Create and edit contacts in accessible dialogs.
- View a contact's details and creation date.
- Confirm before deleting a contact.
- Navigate paginated results and choose the number of rows per page.
- Show success and error feedback with Sonner notifications.
- Browse short descriptions of the technologies used in the app.
- Keep data in PostgreSQL through the Fastify API.

## Technology stack

| Area     | Technologies                                                     |
| -------- | ---------------------------------------------------------------- |
| Frontend | React, TypeScript, Vite, React Router, CSS Modules               |
| Backend  | Node.js, TypeScript, Fastify, REST API                           |
| Database | PostgreSQL, parameterized raw SQL, SQL migrations, node-postgres |
| Quality  | Vitest, ESLint, Prettier                                         |
| Tooling  | npm workspaces                                                   |

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL, either local or hosted

## Setup

Run commands from the `crm-demo` directory.

Install dependencies:

```sh
npm install
```

Create `backend/.env` from `backend/.env.example`, then set `DATABASE_URL` to your PostgreSQL connection string. Keep `.env` private and do not commit it.

Apply the database migrations:

```sh
npm run migrate --workspace @crm-demo/backend
```

Start the frontend and backend development servers:

```sh
npm run dev
```

Vite prints the frontend URL. The frontend forwards `/api` and `/health` requests to Fastify at `http://127.0.0.1:3000`.

## API

| Method   | Path                | Description                                                       |
| -------- | ------------------- | ----------------------------------------------------------------- |
| `GET`    | `/health`           | Check that the API is available.                                  |
| `GET`    | `/api/contacts`     | List contacts. Supports pagination query parameters.              |
| `POST`   | `/api/contacts`     | Create a contact. Name and email are required; phone is optional. |
| `PATCH`  | `/api/contacts/:id` | Update a contact.                                                 |
| `DELETE` | `/api/contacts/:id` | Delete a contact.                                                 |

## Quality checks

Run from `crm-demo`:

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
  backend/                 Fastify API, PostgreSQL access, migrations, and tests
  frontend/                React app, styles, and Vite configuration
  docs/screenshots/         UI screenshots used in this README
  README.md
```

This is a focused demo of the selected technologies and a basic contacts workflow. Authentication, role-based access, and larger CRM modules are outside its scope.
