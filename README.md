# Postbox — Mailbox Order Manager

# Demo link 
https://drive.google.com/file/d/1M6IJY2EJL7efr1TM74MbpvaBgfaAKCcI/view?usp=sharing


Internal order management for pre-warmed Google Workspace and Microsoft 365 mailboxes. Built with Next.js App Router, strict TypeScript, PostgreSQL, and Prisma.

## Run locally

1. Install Node.js 20+ and Docker Compose.
2. Copy `.env.example` to `.env` and set `SESSION_SECRET` to a random value of at least 32 characters.
3. Start PostgreSQL: `docker compose up -d postgres`
4. Install dependencies: `npm install`
5. Generate the Prisma client and apply the schema: `npm run db:generate && npm run db:deploy`
6. Seed demo accounts: `npm run db:seed`
7. Start the web app: `npm run dev`
8. In another terminal, run the provisioning worker: `npm run worker`

The demo accounts share the seeded password `MailboxDemo!2026`:

| Role | Email |
| --- | --- |
| Admin | `admin@postbox.test` |
| Customer | `customer@postbox.test` |

For a single worker pass (handy after adding an order), run `npm run worker:once`. Mock provider latency and random failure probability are configured in `.env`.

## Tests and checks

- `npm test` — unit tests for allowed and rejected order transitions.
- `npm run test:integration` — PostgreSQL integration test for atomic order creation, mailbox creation, audit creation, and idempotent replay. Set `DATABASE_URL` and apply migrations first.
- `npm run typecheck` — strict TypeScript check.
- `npm run lint` — ESLint.
- `npm run build` — production build.

## Project map

- `src/app/api` — thin HTTP route adapters and authentication endpoints.
- `src/domain` — validation schemas and pure order state machine.
- `src/services` — order lifecycle, idempotency, authorization-sensitive operations, and authentication.
- `src/repositories` — persistence queries and order creation.
- `src/worker` — provider strategy, atomic queue claim, and provisioning loop.
- `src/config` — shared limits, provider defaults, endpoint-independent configuration, and validated environment.
- `src/lib/api` — client endpoint paths and typed fetch wrapper.
- `prisma` — schema, migrations, and deterministic demo seed.
- `docs` — architecture notes and AI worklog.
