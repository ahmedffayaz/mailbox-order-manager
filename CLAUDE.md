# Claude Code project guide

## Project

Postbox is a Next.js App Router and TypeScript mailbox-order manager backed by PostgreSQL and Prisma. The `README.md` has setup commands and demo credentials; `docs/ARCHITECTURE.md` explains the design choices.

## Before editing

- Read the relevant route, service, repository, and domain modules before changing behavior.
- Keep route handlers thin. Put business rules in `src/services` or `src/domain`; keep database queries in `src/repositories` unless a transaction spans multiple models.
- Reuse `src/config/constants.ts` for shared limits and `src/lib/api/endpoints.ts` for browser API paths.
- Validate external input with Zod and return public errors through `src/lib/http/api-error.ts`.

## Invariants

- Customers may only read their own orders. Admin reads and retries require an admin session.
- Order transitions are `PENDING → PROVISIONING → ACTIVE | FAILED` and `FAILED → PENDING`. Add every transition to the audit log in the same transaction as the status update.
- Keep the unique `(customerId, idempotencyKey)` constraint and PostgreSQL `FOR UPDATE SKIP LOCKED` queue claim. Do not move provider calls inside the queue claim transaction.
- Mock provider failures and latency are configured by environment variables and validated in `src/config/env.ts`.

## Checks

Run `npm run typecheck`, `npm run lint`, and `npm test` after code changes. Run `npm run test:integration` with Postgres running and migrations applied. Run `npm run build` before calling the implementation production-buildable.

Do not commit `.env`, generated `.next` output, or `node_modules`. Update the tests and architecture notes when changing lifecycle or persistence behavior.
