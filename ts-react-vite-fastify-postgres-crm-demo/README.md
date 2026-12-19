# CRM Demo

A small, working full-stack contacts app. It demonstrates a TypeScript monorepo with a React interface, a Fastify REST API, and PostgreSQL persistence using raw SQL and migrations.

## Features

- List contacts with name, email, and optional phone number.
- Create and edit contacts in accessible dialogs.
- View a contact's details and creation date.
- Confirm before deleting a contact.
- Navigate paginated results and choose the number of rows per page.
- Show success and error feedback with Sonner notifications.
- Browse short descriptions of the technologies used in the app.
- Keep data in PostgreSQL through the Fastify API.

## App screenshots

The screenshots below show the React app's main page and its key interactions.

Watch the [CRM Demo app video (MP4)](docs/videos/crm-demo-complete.mp4) for a slow, full-page recording of the contacts workflow, including add, edit, view, pagination, delete, technology details, and scrolling.

### Contacts page

Contact list, row actions, pagination, technology stack cards, and footer.

![CRM Demo contacts overview](docs/screenshots/contacts-overview.png)

### Technology card tooltip

Hover over a technology chip in the app to see a short description.

![Technology card tooltip preview](docs/screenshots/technology-tooltip.png)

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

### Unknown route

![Not found page](docs/screenshots/not-found.png)

## Technology stack

This project uses a small set of common tools. Here is what each one does in this app.

### Frontend

- **React** builds the contacts screen from reusable components. It keeps the UI in sync when contacts, dialogs, or pagination change.
- **React DOM** connects the React component tree to the browser page.
- **TypeScript** adds types to JavaScript. The frontend uses it to describe contact data, component props, and API responses, which helps catch mistakes while coding.
- **Vite** runs the frontend development server and creates the optimized files used for a production build.
- **React Router** maps browser URLs to screens, including the contacts page and the not-found page.
- **CSS Modules** keep component styles scoped to their own module, which helps avoid accidental style conflicts.
- **Sonner** displays short success and error notifications after actions such as saving or deleting a contact.

### Backend and API

- **Node.js** runs the backend JavaScript outside the browser.
- **Fastify** handles HTTP requests, validates request data, and sends responses from the API.
- **REST API** is the HTTP interface between the React app and backend. The contacts routes use `GET`, `POST`, `PATCH`, and `DELETE` requests with JSON data.
- **Route, controller, service, and repository modules** keep API routing, request handling, application behavior, and database queries in separate parts of the backend.
- **dotenv** loads local settings such as `DATABASE_URL` from the private `backend/.env` file.
- **tsx** runs the TypeScript backend directly during development and migration commands.

### Database

- **PostgreSQL** stores contacts in a relational database so the data remains available after the app restarts.
- **Raw SQL** makes the database queries explicit. The app uses parameterized queries so contact values are passed separately from SQL commands.
- **SQL migrations** create and update the database schema in a numbered, repeatable order.
- **node-postgres (`pg`)** is the Node.js driver used to connect to PostgreSQL and run SQL queries.

### Testing and code quality

- **Vitest** runs backend tests, including Fastify route tests.
- **ESLint** checks TypeScript and JavaScript code for common errors and project rules.
- **Prettier** checks and formats backend source files and documentation.
- **TypeScript compiler** checks types and builds the frontend and backend into runnable output.

### Project tooling

- **npm workspaces** keep the frontend and backend in one repository while letting the root scripts install dependencies and run checks for both apps.

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL, either installed locally or hosted by a provider such as Supabase

## Run the app locally

Run these commands from the `ts-react-vite-fastify-postgres-crm-demo` project folder. The root `package.json` manages the frontend and backend as npm workspaces, so install dependencies once from this folder.

### 1. Install dependencies

```sh
npm install
```

### 2. Create or choose a PostgreSQL database

For a local PostgreSQL installation, create a database named `crm_demo` if it does not already exist:

```sh
createdb crm_demo
```

If you use Supabase or another hosted PostgreSQL provider, open its database connection settings and copy the PostgreSQL connection URL. The project name and database password alone are not a connection URL. See the [backend guide](backend/README.md) for more database setup details.

### 3. Configure the backend

Create your private environment file by copying the example. In PowerShell, run:

```powershell
Copy-Item backend/.env.example backend/.env
```

Open `backend/.env` and set `DATABASE_URL` to your database connection URL. For local PostgreSQL, it may look like this:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_demo
```

Replace `YOUR_PASSWORD` with your local PostgreSQL password. For a hosted database, use its supplied URL and SSL settings. Keep `backend/.env` private. It is ignored by Git and must not be committed.

### 4. Create the database tables

Run the SQL migrations once after configuring the database. The migration command creates the contacts table and records which migrations have run:

```sh
npm run migrate --workspace @crm-demo/backend
```

### 5. Start the frontend and backend

```sh
npm run dev
```

This starts both development servers. Open the frontend URL printed by Vite, usually `http://localhost:5173`. The frontend sends `/api` and `/health` requests to the Fastify API at `http://127.0.0.1:3000`.

To check the API directly, open `http://127.0.0.1:3000/health`. It should return JSON with status `ok`. Contact data needs a reachable database and completed migrations. Press `Ctrl+C` in the terminal to stop the development servers.

## How the app works

1. React displays the contacts page in the browser.
2. The frontend calls the Fastify REST API for contact data.
3. Fastify validates requests and passes contact operations through route, controller, service, and repository modules.
4. The repository runs parameterized SQL queries against PostgreSQL.
5. SQL migration files create and update the database schema.

The app keeps its data in PostgreSQL, so contacts remain after restarting the browser or development server.

## API

| Method   | Path                | Description                                                       |
| -------- | ------------------- | ----------------------------------------------------------------- |
| `GET`    | `/health`           | Check that the API is available.                                  |
| `GET`    | `/api/contacts`     | List contacts. Supports pagination query parameters.              |
| `POST`   | `/api/contacts`     | Create a contact. Name and email are required; phone is optional. |
| `PATCH`  | `/api/contacts/:id` | Update a contact.                                                 |
| `DELETE` | `/api/contacts/:id` | Delete a contact.                                                 |

## Quality checks

Run these from the `ts-react-vite-fastify-postgres-crm-demo` project folder:

```sh
npm run build
npm run lint
npm test
npm run typecheck --workspace @crm-demo/backend
npm run format:check --workspace @crm-demo/backend
```

The build compiles the frontend and backend. Lint checks code style. Vitest runs the backend tests. The final two commands check backend TypeScript types and formatting.

## Troubleshooting

- If the app cannot load contacts, confirm PostgreSQL is running and `DATABASE_URL` in `backend/.env` is correct.
- If the database is new, run the migration command from step 4.
- If port `3000` or `5173` is already in use, stop the other process or change the relevant development server port.
- The health endpoint can respond even when PostgreSQL is unavailable. A successful health check alone does not confirm that contact queries can reach the database.

## Project layout

```text
ts-react-vite-fastify-postgres-crm-demo/
  package.json              Root npm workspace scripts
  package-lock.json         Shared dependency lockfile
  backend/                 Fastify API, PostgreSQL access, migrations, and tests
  frontend/                React app, styles, and Vite configuration
  docs/screenshots/         UI screenshots used in this README
  README.md
```

## Scope

This is a focused demo of the selected technologies and a basic contacts workflow. Authentication, role-based access, and larger CRM modules are outside its scope.
