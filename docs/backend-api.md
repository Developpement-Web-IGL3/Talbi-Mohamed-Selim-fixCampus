# Backend API

The Express API uses PostgreSQL and serves interactive OpenAPI documentation at `/swagger`.
Copy `.env.example` to `.env` and set a private `JWT_SECRET` with at least 32 characters before starting the stack with `docker compose up --build`.

## Demo accounts

The local seed accounts use the password `CampusDemo123!`:

- `admin@fixit-campus.test` — administrator
- `technician@fixit-campus.test` — technician
- `member@fixit-campus.test` — member

These accounts are for local development only. Change or remove them before deploying the application.

## Routes

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET|POST /api/tickets`, `GET|PUT|DELETE /api/tickets/:id`
- `PATCH /api/tickets/:id/status`, `PATCH /api/tickets/:id/assign`
- `GET|POST /api/rooms`, `GET|PUT|DELETE /api/rooms/:id`, `GET /api/rooms/:id/tickets`
- `GET /api/users`, `GET|PUT|DELETE /api/users/:id` (admin only)
- `GET /api/stats` (admin only)
- `GET|POST /api/tickets/:id/interventions`, `PUT|DELETE /api/interventions/:id`
- `GET /api/health`

Protected routes require `Authorization: Bearer <token>`. Members can access only their tickets; only admins can change room and user records. The API checks the ticket workflow and critical-ticket description rule on the server.

## API smoke check

With Compose running, execute `docker compose exec api node scripts/api-smoke-test.js`. The script verifies authentication, role restrictions, ticket and room CRUD, workflow transitions, interventions, statistics, and Swagger, then removes the records it created.
