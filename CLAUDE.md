# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

`ph-health-care-starter` is an early-stage, role-based healthcare backend (Admin / Doctor / Patient). It is currently a skeleton: the User/Admin/Doctor/Patient data model exists, but there are no feature routes, controllers, or auth yet — `src/app/routes/index.ts` wires an empty route array. Treat feature work as building from near-zero rather than extending established patterns.

## Tech stack

- **Runtime/framework**: Node.js, Express 5, TypeScript (strict mode)
- **ORM/DB**: Prisma 6 + PostgreSQL
- **Other deps**: `cors`, `dotenv`, `http-status`
- **Dev tooling**: `ts-node-dev` (dev server with respawn/transpile-only), `tsc` (build)
- **Containerization**: Docker (multi-stage `Dockerfile`), Docker Compose for local dev
- **CI/CD**: GitHub Actions (`.github/workflows/docker-build.yml`) builds/pushes a Docker image to Docker Hub and pings a Render deploy webhook on every push to `main` — pushes to `main` trigger a real deploy.

## Folder structure

- `src/server.ts` — entrypoint; boots the HTTP server and handles graceful shutdown on unhandled promise rejections.
- `src/app.ts` — Express app setup: CORS, JSON/urlencoded body parsing, a single `GET /` route, error middleware.
- `src/config/index.ts` — loads `.env` and exposes `node_env`, `port`, `database_url`.
- `src/app/routes/index.ts` — central route aggregator; currently has no feature routes mounted.
- `src/app/middlewares/globalErrorHandler.ts` — catch-all Express error handler.
- `src/app/middlewares/notFound.ts` — 404 handler.
- `src/app/shared/catchAsync.ts` — wraps async route handlers to forward errors to `next()`.
- `src/app/shared/sendResponse.ts` — standard response envelope `{ success, message, meta, data }`.
- `prisma/schema/` — **split Prisma schema**, not the default single-file layout. `package.json` sets `"prisma": {"schema": "./prisma/schema"}`, so every `.prisma` file in this directory is merged:
  - `schema.prisma` — generator + datasource only, no models.
  - `enum.prisma` — shared enums (`UserRole`, `UserStatus`, `Gender`).
  - `user.prisma` — `User`, `Admin`, `Doctor`, `Patient` models.
  - `migrations/` — generated migration history; never hand-edit.
- `.claude/skills/dev-up/` and `.claude/skills/add-prisma-model/` — project-specific Claude skills documenting the dev-stack startup flow and the split-schema Prisma workflow in detail.

## How to run, build, and test

**Local dev (via Docker, the intended flow — see `.claude/skills/dev-up`):**
```
docker compose -f docker-compose.dev.yml up -d
docker exec -it healthcare-api npm run dev
```
The `api` container starts with `command: sleep infinity` (bind-mounts source but does not auto-start the server), so `npm run dev` must be run manually inside it each time. Postgres is exposed on host port **5433** (not 5432). The container's `DATABASE_URL` is hardcoded in `docker-compose.dev.yml` to reach the `postgres` service directly, independent of `.env`. On a fresh Postgres volume, run `docker exec -it healthcare-api npx prisma migrate dev` before starting the dev server.

**Scripts** (`package.json`):
- `npm run dev` — `ts-node-dev --respawn --transpile-only ./src/server.ts`
- `npm run build` — `tsc` (outputs to `dist/`, per `tsconfig.json`)
- `npm start` — `node ./dist/server.js` (runs the build output; used in the production Docker image)

**Tests**: no test framework or test script is configured yet.

## Coding conventions

- TypeScript `strict` mode is on (`tsconfig.json`); `rootDir` is `src/`, output goes to `dist/`.
- Async route handlers should be wrapped in `catchAsync` so errors reach `globalErrorHandler` via `next()`, rather than using try/catch per handler.
- Responses should go through `sendResponse` for the standard `{ success, message, meta, data }` envelope.
- Error handling is centralized in `globalErrorHandler`; a `notFound` middleware exists for unmatched routes. Note: in the current `src/app.ts`, `globalErrorHandler` is mounted *before* `notFound`, which means `notFound` won't actually be reached for unmatched routes — middleware order matters here and should be `notFound` last, after all routes.
- Prisma models follow the pattern established in `user.prisma`: `id String @id @default(uuid())`, `createdAt`/`updatedAt` timestamps, `@@map("snake_case_table_name")`, and (for role tables) a `user User @relation(fields: [email], references: [email])` link. New enums go in `enum.prisma`, not inlined. See `.claude/skills/add-prisma-model` before adding models.
- Config values are centralized in `src/config/index.ts` (reads from `.env` via `dotenv`) rather than reading `process.env` directly elsewhere.

## Changelog policy

Whenever the user requests a code change, log it in `CHANGELOG.md` (date, what changed, why) before/after making the change — see that file for the entry format.
