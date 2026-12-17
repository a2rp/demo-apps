# CRM Demo

A compact TypeScript CRM for property management. It demonstrates a React and Vite frontend, a Fastify API, PostgreSQL migrations, and npm workspaces.

## Included workflows

- Create and view organization-scoped properties.
- Add sub-properties to organize a property, then assign units to them.
- Add units to a property and track availability.
- Add parking spaces to a property, optionally link them to a sub-property, and update each space as available, assigned, or under maintenance.
- Record unit-specific charges and payments in a dated ledger, with a running balance.
- Manage applicant, resident, and vendor contacts.
- Create draft leases, activate them, and end them. Activating or ending a lease updates unit availability in the same database transaction.

This is a local-development demo. Email/password sign-in and expiring bearer sessions are implemented, and the browser protects the Contacts and Properties pages. Use the account provisioning CLI below to create a user; there is no self-service registration flow. The API checks sessions and organization membership, and viewer memberships are read-only. Audit history and production deployment configuration remain future work.

## Run locally

Requirements: Node.js 24 or newer, npm, and Docker Compose.

1. Install the workspace dependencies from this folder:

   ```sh
   npm install
   ```

2. Copy the example environment files:

   ```powershell
   Copy-Item .env.example backend/.env
   Copy-Item frontend/.env.example frontend/.env
   ```

3. Start PostgreSQL and apply the schema and demo organization seed:

   ```sh
   docker compose up -d database
   npm run db:migrate --workspace @crm/backend
   ```

4. Start the API and frontend in separate terminals:

   ```sh
   npm run dev --workspace @crm/backend
   ```

   ```sh
   npm run dev --workspace @crm/frontend
   ```

5. Create a sign-in account from the `backend` folder:

   ```sh
   node --env-file-if-exists=.env --import tsx src/modules/auth/create-user-cli.ts
   ```

   Enter the demo organization ID from `frontend/.env` when prompted. The CLI asks for a name, email, role, and password, then creates the user and membership in one transaction.

6. Open the Vite URL shown in the terminal and sign in with that account. Use **Properties** to create a property, then open it to add sub-properties, assign units, manage leases, and track parking spaces. Select **View ledger** on a unit to record charges and payments. Use **Contacts** to add applicants and other contacts. The demo organization ID is prefilled from `frontend/.env`.

## Parking spaces

The property details page lists spaces in number order and lets you add a space, optionally associate it with a sub-property, and change its status. Status updates are scoped to the selected organization and property. The API endpoints are:

- `GET /api/properties/:propertyId/parking-spaces`
- `POST /api/properties/:propertyId/parking-spaces` with `spaceNumber` and optional `subPropertyId`
- `PATCH /api/properties/:propertyId/parking-spaces/:spaceId` with one of `available`, `assigned`, or `maintenance` as `status`

These routes currently use the demo `X-Organization-Id` request header; they do not authenticate the caller.

## Useful checks

```sh
npm run build
npm run lint
npm run typecheck
npm run test:backend
```

The frontend and backend are separate npm workspaces under this repository. API requests send the demo organization ID in the `X-Organization-Id` header; authentication and authorization are future work.
