---
name: dev-up
description: Start the local dev stack for this repo (Postgres + api container) via docker-compose.dev.yml and get the Express dev server running inside the container. Use when the user asks to run/start the app locally, or start dev environment.
---

This repo's `docker-compose.dev.yml` intentionally starts the `api` container with `command: sleep infinity` — it bind-mounts the live source code but does NOT auto-start the server, so a manual step is required every time.

To bring up the dev environment:

1. `docker compose -f docker-compose.dev.yml up -d` — starts `postgres` (host port 5433) and `api` (host port 5000) containers.
2. `docker exec -it healthcare-api npm run dev` — runs `ts-node-dev --respawn --transpile-only ./src/server.ts` inside the container. Leave this running in the foreground (or use a separate terminal/background job) to get live-reload on file changes.
3. If this is a fresh Postgres volume, also run `docker exec -it healthcare-api npx prisma migrate dev` before starting the dev server, so the schema (`prisma/schema/*.prisma`) is applied.

To stop everything: `docker compose -f docker-compose.dev.yml down` (add `-v` only if the user explicitly wants to wipe the Postgres volume too — never do this without asking, it deletes local data).

Note: the `api` service's `DATABASE_URL` is hardcoded in `docker-compose.dev.yml` to point at the `postgres` service (not whatever is in `.env`), so no extra config is needed for the container to reach the database.
