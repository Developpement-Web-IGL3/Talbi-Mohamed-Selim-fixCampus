# FixIt Campus

Campus fault and maintenance management app: students and staff report faults, technicians handle tickets, the admin manages rooms and statistics.

## Run with Docker

Requires Docker Desktop and Git.

```powershell
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the printed value after `JWT_SECRET=` in `.env` (the API refuses to start with a secret shorter than 32 characters), then:

```powershell
docker compose up --build
```

| Service | Address |
| --- | --- |
| App | http://localhost:4200 |
| API | http://localhost:5000/api |
| Swagger | http://localhost:5000/swagger |
| Health check | http://localhost:5000/api/health |

`docker compose down` stops the stack and keeps the database. `docker compose down -v` also deletes the database, so `backend/db/init.sql` runs again on the next start.

## Demo accounts

Created by `backend/db/init.sql`. Password for all three: `CampusDemo123!`

| Role | Email |
| --- | --- |
| Admin | admin@fixit-campus.test |
| Technician | technician@fixit-campus.test |
| Member | member@fixit-campus.test |

`backend/db/mock-data.sql` adds 3 more technicians, 8 members, 11 rooms, 28 tickets and 10 interventions (same password). It loads automatically on a fresh database. To add it to an existing one (run once, or the tickets are duplicated):

```powershell
Get-Content backend/db/mock-data.sql | docker compose exec -T db psql -U fixit -d fixitcampus
```

## API smoke test

With the stack running:

```powershell
docker compose exec api node scripts/api-smoke-test.js
```

## Local development without Docker

Start PostgreSQL, run `backend/db/init.sql` on it, copy `.env` into `backend/` (the API reads it from its own folder) and set `DB_HOST=localhost` there. Then, in two terminals:

```powershell
cd backend; npm install; npm run dev
```

```powershell
cd frontend; npm install; npm start
```

The Angular dev server forwards `/api` to `http://localhost:5000` through `frontend/proxy.conf.json`.

## Structure

- `frontend/`: Angular 20 (standalone components), served by Nginx in Docker
- `backend/`: Node/Express API with Swagger; `backend/db/init.sql` holds the schema and seed data
- `docs/`: backlog, API notes, design system
- `rapport/`: report
- `presentation/`: defense slides
- `.agents/skills/`, `AGENTS.md`: instructions for the AI coding agent
