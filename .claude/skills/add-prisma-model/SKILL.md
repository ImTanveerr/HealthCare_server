---
name: add-prisma-model
description: Add a new Prisma model to this repo's split schema and run the migration. Use when the user asks to add/create a new database model, table, or Prisma schema change.
---

This repo does NOT use the default single `prisma/schema.prisma` file. `package.json` sets `"prisma": {"schema": "./prisma/schema"}`, so Prisma reads every `.prisma` file under `prisma/schema/` and merges them:

- `prisma/schema/schema.prisma` — generator + datasource only, do not add models here.
- `prisma/schema/enum.prisma` — shared enums (`UserRole`, `UserStatus`, `Gender`, etc.).
- `prisma/schema/user.prisma` — `User`, `Admin`, `Doctor`, `Patient` models.

To add a new model:

1. Decide whether it belongs in an existing file (e.g. another role-linked entity) or needs its own new `prisma/schema/<name>.prisma` file — follow the existing pattern of one file per domain concept.
2. Add any new enums to `enum.prisma` rather than inlining them.
3. Follow the conventions already in `user.prisma`: `id String @id @default(uuid())`, `createdAt`/`updatedAt` timestamps, `@@map("snake_case_table_name")` for the table name, and a `user User @relation(fields: [email], references: [email])` style link if the model is tied to a `User`.
4. Run `npx prisma migrate dev --name <short_description>` from the project root (or inside the dev container via the `dev-up` skill) to generate and apply the migration — this also regenerates the Prisma client.
5. Do not hand-edit files under `prisma/schema/migrations/` — they are generated.
