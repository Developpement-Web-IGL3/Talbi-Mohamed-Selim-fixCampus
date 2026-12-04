# AGENTS.md - FixIt Campus

## Context
Individual project for the Angular Development module. Campus fault management app.
The student must be able to explain and justify ALL the code in the defense: write simple, readable code, comment when useful, and briefly explain your choices.

## Stack
- Frontend: Angular 24, standalone components, Signals (signal, computed)
- Backend: Node/Express, swagger-jsdoc + swagger-ui-express (route /swagger)
- Database: PostgreSQL
- Deployment: Docker (docker compose up --build)

## Domain
- Entities: Tickets (title, description, priority low/medium/high/critical, status open/in progress/resolved/closed, room, creation date, author, assigned technician), Rooms/Equipment (name, building, floor, equipment type), Interventions (optional: ticket, technician, date, comment)
- Roles: student/staff, technician, admin
- Full CRUD on every entity

## Repo structure
frontend/, backend/, docs/, rapport/, presentation/, docker-compose.yml, .env.example

## Conventions
- Git: one branch per feature (feature/...), regular commits with clear messages (e.g. feat: add ticket-card), Pull Request to main, one Issue per task
- Never any secret in the repo: everything goes through .env (ignored) and .env.example
- Every API endpoint documented in Swagger: description, parameters, request body, response codes
- Angular: one service per resource (TicketService, RoomService, AuthService), no HTTP calls inside components
- Naming: kebab-case files, PascalCase classes

## Available skills (.agents/skills/)
- dev-angular: frontend development
- testing: unit tests and API checks
- devops: Docker, docker-compose, GitHub

## Design Philosophy

Le design est moderne, leger et aere, dans l'esprit des dashboards produit actuels (Linear, Vercel). La source de verite est docs/design-system.md : le lire avant toute modification de l'interface.

### UI Principles
- Barre laterale claire avec icones sur desktop, barre d'onglets en bas sur mobile
- Une seule couleur d'accent (indigo), badges de statut en pastilles discretes
- Coins arrondis (10px controles, 14px cartes), bordures fines, ombres tres legeres
- Details soignes : avatar, tuiles de resume, barre de priorite, micro-animations courtes

### Rules
- Toutes les couleurs, tailles et espacements viennent des variables CSS de frontend/src/styles.css, jamais de valeurs en dur dans les composants
- Pas de librairie UI (Material, Bootstrap), CSS simple et icones SVG integrees
- Mobile-first, clavier et focus visibles, contraste AA, mode sombre supporte

### Avoid
- Degrades, effets glow, emojis, illustrations
- Ombres lourdes, animations decoratives
- Textes marketing ou contenu factice

## Working rule
Before coding a feature: state the plan in a few lines, create the feature/... branch, code, test, then propose the commit.