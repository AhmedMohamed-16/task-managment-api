# Task Management API

A production-grade **REST API** for managing projects and tasks, built with **Express.js**, **TypeScript**, **Sequelize ORM**, and **PostgreSQL**.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
  - [Running Migrations](#running-migrations)
  - [Running Seeders](#running-seeders)
- [Running the Application](#running-the-application)
  - [Development Mode](#development-mode)
  - [Production Mode](#production-mode)
- [API Documentation](#api-documentation)
- [Docker Support](#docker-support)
  - [How Docker Works in This Project](#how-docker-works-in-this-project)
  - [Start Containers](#start-containers)
  - [Stop Containers](#stop-containers)
  - [Rebuild Containers](#rebuild-containers)
  - [Run Migrations Inside Docker](#run-migrations-inside-docker)
  - [Seed Data Inside Docker](#seed-data-inside-docker)
- [Project Structure](#project-structure)
- [Example API Requests](#example-api-requests)
- [Troubleshooting](#troubleshooting)

---

## Project Overview

This API allows authenticated users to create and manage **Projects** and **Tasks**. Each user owns their projects, and tasks belong to a project. The API enforces ownership access control so users can only read or modify their own data.

---

## Features

- **JWT Authentication** — register, login, and secure all routes with Bearer tokens
- **Projects CRUD** — create, list, get, update, and delete projects
- **Tasks CRUD** — manage tasks nested under projects with full CRUD operations
- **Ownership Authorization** — users can only access their own projects and tasks; admins bypass this check
- **Request Validation** — all inputs validated with Zod schemas before reaching the controller
- **Pagination & Sorting** — every list endpoint supports `page`, `limit`, `sortBy`, and `order` query params
- **Filtering** — filter projects by `status`; filter tasks by `status` and `priority`
- **In-Memory Caching** — list responses cached with `node-cache` (5-minute TTL) and invalidated on mutation
- **Rate Limiting** — global 100 req/15 min per IP; stricter 5 req/15 min on the login endpoint
- **Security Headers** — Helmet applied globally
- **Structured Logging** — Winston logger with `debug`/`http`/`info`/`error` levels; Morgan routes HTTP logs through Winston
- **Graceful Shutdown** — captures `SIGTERM`/`SIGINT` and closes the HTTP server + DB pool cleanly
- **Swagger / OpenAPI 3** — interactive API docs at `/api-docs`
- **Docker Support** — fully containerized with a multi-stage Dockerfile and `docker-compose`

---

## Architecture Overview

```
src/
├── config/           # Sequelize CLI config (database.js) + Swagger setup (swagger.ts)
├── controllers/      # Route handlers — thin layer, delegates to services/models
├── middlewares/      # Cross-cutting concerns: auth, CORS, error handler, logger, security, validation
├── migrations/       # Sequelize CLI migration files
├── models/           # Sequelize model definitions + associations index
├── routes/           # Express Router definitions (auth, projects, tasks)
├── seeders/          # Sequelize CLI seed data
├── types/            # Global TypeScript augmentations (e.g. express.d.ts)
├── utils/            # Pure utilities: AppError, catchAsync, JWT, cache, pagination, logger
├── validators/       # Zod schemas for request validation
├── app.ts            # Express application factory (middlewares + routes)
└── index.ts          # Entry point: DB connect → createApp() → listen + graceful shutdown
```

**Request lifecycle:**
```
Client → CORS → Security (Helmet + Rate Limit) → Morgan Logger
       → Route → validate() middleware (Zod)
       → requireAuth middleware (JWT → DB user lookup)
       → Controller → Model (Sequelize + PostgreSQL)
       → Response
       → errorHandler (on any thrown AppError or unexpected error)
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 22 |
| Language | TypeScript 5 |
| Framework | Express.js 5 |
| ORM | Sequelize 6 |
| Database | PostgreSQL 16 |
| Validation | Zod 4 |
| Auth | JSON Web Token (jsonwebtoken) |
| Password Hashing | bcrypt |
| Logging | Winston + Morgan |
| Caching | node-cache |
| Security | Helmet + express-rate-limit |
| API Docs | swagger-ui-express + swagger-jsdoc |
| Build | esbuild |
| Dev Server | tsx (watch mode) |
| Containerization | Docker + Docker Compose |

---

## Installation

### Prerequisites

- **Node.js** ≥ 22
- **PostgreSQL** ≥ 14 (or use Docker — see [Docker Support](#docker-support))
- **npm** ≥ 10

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-username/task-management-api.git
cd task-management-api

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your local values
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in the values.

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | HTTP port the server listens on |
| `NODE_ENV` | No | `development` | Environment (`development` / `production`) |
| `ALLOWED_ORIGINS` | Yes | — | Comma-separated list of allowed CORS origins |
| `JWT_SECRET` | **Yes** | — | Secret used to sign/verify JWT tokens |
| `JWT_EXPIRES_IN` | No | `1h` | JWT expiry duration (e.g. `1h`, `7d`) |
| `DB_HOST` | Yes* | `localhost` | PostgreSQL host |
| `DB_PORT` | No | `5432` | PostgreSQL port |
| `DB_NAME` | Yes* | — | Database name |
| `DB_USER` | Yes* | — | Database username |
| `DB_PASSWORD` | Yes* | — | Database password |
| `DB_LOGGING` | No | `false` | Set to `true` to log SQL queries |
| `DATABASE_URL` | Yes* | — | Full PostgreSQL connection string (overrides `DB_*` vars) |

> **\*** Either `DATABASE_URL` **or** all four `DB_HOST / DB_NAME / DB_USER / DB_PASSWORD` must be set.

---

## Database Setup

### Running Migrations

Migrations create the `users`, `projects`, and `tasks` tables.

```bash
# Apply all pending migrations
npx sequelize-cli db:migrate

# Undo the last migration
npx sequelize-cli db:migrate:undo

# Undo all migrations
npx sequelize-cli db:migrate:undo:all
```

### Running Seeders

Seeders insert demo data (a sample user, project, and two tasks).

```bash
# Run all seeders
npx sequelize-cli db:seed:all

# Undo all seeders
npx sequelize-cli db:seed:undo:all
```

> **Demo credentials inserted by the seeder:**
> - Email: `ahmed@example.com`
> - Password: `password123`

---

## Running the Application

### Development Mode

Uses `tsx` in watch mode — automatically restarts on file changes and loads `.env` automatically.

```bash
npm run dev
```

Server starts on `http://localhost:3000`.

### Production Mode

```bash
# 1. Build the TypeScript source into a single bundle
npm run build

# 2. Start the compiled server
npm start
```

---

## API Documentation

After starting the server, open your browser at:

```
http://localhost:3000/api-docs
```

This opens the interactive **Swagger UI**. You can:
- Browse every endpoint with full descriptions, request/response schemas, and examples
- Authorize with your JWT token via the **Authorize** button (top right)
- Execute live requests directly from the browser

The raw **OpenAPI JSON spec** is available at:

```
http://localhost:3000/api-docs.json
```

Import this URL into Postman, Insomnia, or any other API client.

---

## Docker Support

### How Docker Works in This Project

The project uses a **multi-stage Dockerfile**:

1. **Stage 1 — Builder** (`node:22-alpine`): installs all dependencies (including dev) and compiles TypeScript with `esbuild` into `dist/index.js`.
2. **Stage 2 — Runner** (`node:22-alpine`): copies only the compiled bundle and production `node_modules` into a clean, minimal image.

`docker-compose.yml` defines two services:
- **`postgres`** — PostgreSQL 16 with a named volume (`postgres_data`) for data persistence and a health check.
- **`app`** — the Node.js application, which only starts **after** the database is healthy (`depends_on: condition: service_healthy`).

Environment variables are injected via `env_file: .env`, with `DB_HOST` overridden to `postgres` (the Docker service name) at runtime.

### Start Containers

```bash
# Build images and start all services in the background
docker compose up --build -d

# Watch logs in real time
docker compose logs -f app
```

### Stop Containers

```bash
# Stop all containers (data volume is preserved)
docker compose down

# Stop AND remove the data volume (⚠ deletes all database data)
docker compose down -v
```

### Rebuild Containers

Use this after changing the `Dockerfile`, `package.json`, or TypeScript source:

```bash
docker compose up --build -d
```

### Run Migrations Inside Docker

After the containers are running:

```bash
docker compose exec app npx sequelize-cli db:migrate
```

### Seed Data Inside Docker

```bash
docker compose exec app npx sequelize-cli db:seed:all
```

---

## Project Structure

```
task-management-api/
│
├── src/
│   ├── config/
│   │   ├── database.js          # Sequelize CLI database configuration
│   │   └── swagger.ts           # OpenAPI spec + Swagger UI setup
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts   # register, login
│   │   ├── project.controller.ts # createProject, getProjects, getProject, updateProject, deleteProject
│   │   └── task.controller.ts   # createTask, getTasks, getTask, updateTask, deleteTask
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.ts   # JWT verification + user existence check
│   │   ├── cors.middleware.ts   # CORS with allowed-origins whitelist
│   │   ├── error_middleware.ts  # Global error handler (dev vs. production format)
│   │   ├── log_requests.ts      # Morgan → Winston HTTP request logger
│   │   ├── security.middleware.ts # Helmet + global rate limiter
│   │   └── validate.middleware.ts # Zod schema validation for body/query/params
│   │
│   ├── migrations/
│   │   ├── 20260624-create-users.js
│   │   ├── 20260625-create-projects.js
│   │   └── 20260625-create-tasks.js
│   │
│   ├── models/
│   │   ├── db.ts                # Sequelize instance (supports DATABASE_URL or DB_* vars)
│   │   ├── index.ts             # Associations: User hasMany Project, Project hasMany Task
│   │   ├── user.model.ts        # User model (bcrypt hooks, defaultScope excludes password)
│   │   ├── project.model.ts     # Project model (status enum: active|completed|archived)
│   │   └── task.model.ts        # Task model (status + priority enums, dueDate)
│   │
│   ├── routes/
│   │   ├── auth.routes.ts       # POST /api/auth/register, POST /api/auth/login
│   │   ├── project.routes.ts    # CRUD /api/projects, mounts task router
│   │   └── task.routes.ts       # CRUD /api/projects/:projectId/tasks
│   │
│   ├── seeders/
│   │   └── 20260625-demo-projects-tasks.js # Demo user, project, and tasks
│   │
│   ├── types/
│   │   └── express.d.ts         # Augments Express Request with req.user
│   │
│   ├── utils/
│   │   ├── apiFeatures.util.ts  # buildPagination, buildSort, buildMeta
│   │   ├── app-error.util.ts    # AppError class (operational errors)
│   │   ├── authorize-project-access.util.ts # getOwnedProjectOrFail helper
│   │   ├── cache.util.ts        # node-cache instance + invalidateByPrefix
│   │   ├── catchAsync.util.ts   # Wraps async route handlers to pass errors to next()
│   │   ├── jwt.util.ts          # signAccessToken, verifyAccessToken
│   │   └── logger.util.ts       # Winston logger instance
│   │
│   ├── validators/
│   │   ├── common.validator.ts  # paginationQuerySchema (shared)
│   │   ├── project.validator.ts # Zod schemas for project endpoints
│   │   └── task.validator.ts    # Zod schemas for task endpoints
│   │
│   ├── app.ts                   # Express app factory
│   └── index.ts                 # Bootstrap: DB authenticate → listen → graceful shutdown
│
├── logs/                        # Winston log files (error.log, combined.log)
├── .env                         # Local environment variables (not committed)
├── .env.example                 # Safe template — committed to git
├── .dockerignore                # Files excluded from Docker build context
├── .gitignore
├── .sequelizerc                 # Sequelize CLI path configuration
├── docker-compose.yml           # Multi-service Docker Compose definition
├── Dockerfile                   # Multi-stage production Dockerfile
├── eslint.config.cjs            # ESLint configuration
├── package.json
├── README.md
└── tsconfig.json
```

---

## Example API Requests

> Replace `<TOKEN>` with the JWT from the login or register response.

### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Ahmed Mohamed", "email": "ahmed@example.com", "password": "securePass123"}'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "ahmed@example.com", "password": "securePass123"}'
```

### Create a Project

```bash
curl -X POST http://localhost:3000/api/projects \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"title": "My First Project", "description": "A demo project.", "status": "active"}'
```

### List Projects (with pagination & filter)

```bash
curl "http://localhost:3000/api/projects?page=1&limit=5&status=active&sortBy=createdAt&order=desc" \
  -H "Authorization: Bearer <TOKEN>"
```

### Create a Task

```bash
curl -X POST http://localhost:3000/api/projects/1/tasks \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"title": "Write unit tests", "priority": "high", "dueDate": "2026-07-15T00:00:00.000Z"}'
```

### Update a Task

```bash
curl -X PATCH http://localhost:3000/api/projects/1/tasks/1 \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status": "done"}'
```

### Delete a Project

```bash
curl -X DELETE http://localhost:3000/api/projects/1 \
  -H "Authorization: Bearer <TOKEN>"
```

---

## Troubleshooting

### `Missing required DB env vars`
The server performs a **fail-fast** check on startup. Make sure your `.env` file exists and contains valid `DB_HOST`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` values (or a `DATABASE_URL`).

### `ECONNREFUSED` connecting to PostgreSQL
- Confirm PostgreSQL is running: `pg_isready -h localhost -p 5432`
- In Docker: ensure the `postgres` container is healthy: `docker compose ps`
- Make sure `DB_HOST=postgres` when running inside Docker (the compose file sets this automatically).

### `Authentication required` on protected routes
You must send the JWT in the `Authorization` header:
```
Authorization: Bearer <your_token_here>
```
Tokens expire after `JWT_EXPIRES_IN` (default: `1h`). Login again to get a fresh token.

### `Email already registered` on register
The email is already in the `users` table. Use a different email or log in with the existing credentials.

### `Too many login attempts`
The `/api/auth/login` route is limited to **5 requests per 15 minutes** per IP. Wait 15 minutes or restart the dev server to reset the in-memory store.

### Port already in use
Change the `PORT` variable in `.env` (e.g., `PORT=3001`) or stop the conflicting process.

### Migration / seeder errors
- Ensure the database exists: `createdb task_managment` (or let the Docker Compose `POSTGRES_DB` env var create it).
- Run migrations before seeders: `npx sequelize-cli db:migrate` then `npx sequelize-cli db:seed:all`.
- Run `npx sequelize-cli db:migrate:undo:all` to reset and try again.

### Docker: `permission denied` on `logs/` folder
Create the `logs/` directory manually and ensure the host user has write permission:
```bash
mkdir -p logs
```
