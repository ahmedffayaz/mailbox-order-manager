# AI-Assisted Engineering Worklog

## Tool and scope

The implementation was developed in the provided Codex workspace. Claude Code CLI was not used in this session, so the prompts and review corrections below describe the actual Codex-assisted work; they are not presented as a Claude transcript. The assessment specifically requests Claude Code evidence, so any later Claude session should be added separately using its real prompts and observations.

## Workflow

### 1. Clarify the requirements

I asked the coding agent to inspect the assessment and project before implementation, with emphasis on maintainable structure: reusable components and helpers, shared constants, a central endpoint registry, and an API client that uses those endpoints. The PDF and starter files were not present in the workspace, so I supplied the full task text before coding began.

I used the task text to define the acceptance checklist: seeded role-based login; customer-scoped orders; idempotent creation; validated and audited status transitions; a concurrent-safe worker; customer and admin screens; PostgreSQL setup; and the required tests and documentation.

### 2. Agree the implementation boundaries

The implementation was organized around a thin HTTP layer, order service, repository, pure state machine, Prisma persistence, and a PostgreSQL-backed worker. I directed the agent to keep business rules out of routes and components, and to keep endpoints and shared configuration in separate modules.

### 3. Implement and review in slices

The work proceeded from schema and lifecycle behavior to API/authentication, worker/provider abstraction, screens, and project documentation. I then ran the app locally and used the observed startup and UI behavior to steer follow-up fixes.

## Representative instructions

These are concise summaries of the actual instructions in this conversation, not fabricated CLI transcript excerpts.

1. Build the assessment from its instructions, emphasizing reusable components/helpers, separate shared values, a dedicated endpoint module, and an API module that consumes those endpoints.
2. Use Next.js App Router, TypeScript, PostgreSQL, layered code, validation, migrations, seed data, Docker Compose, tests, and the required architecture/worklog documentation.
3. Explain how to run the application and diagnose the missing database/environment setup.
4. Review why the admin action controls were absent and make an order view action available in the admin list.

## Review findings and corrections

### Standalone worker did not load `.env`

- **Observed behavior:** Starting the worker raised a Zod error saying `DATABASE_URL` and `SESSION_SECRET` were undefined, even though the app configuration was intended to come from `.env`.
- **Cause:** Next.js loads `.env` for the web app, while the standalone `tsx` worker did not load it before `src/config/env.ts` parsed the environment.
- **Correction:** Added `dotenv/config` to the shared environment module so Node entry points load the same local configuration. The worker should be restarted to pick up the change. A post-fix worker run was not captured in this session.

### Admin actions were unclear for pending orders

- **Observed behavior:** The admin list showed a pending order with no usable action, which made the action column look broken.
- **Cause:** The first version only rendered the retry control for `FAILED` orders; pending orders showed a dash. Retry is only valid for failed orders, but every order still needs a clear way to open its detail page.
- **Correction:** Added a `View` button for every row and kept `Retry` conditional on `FAILED`, consistent with the state machine. The post-change browser check was not captured in this session.

### Login payload contained an extra space

- **Observed behavior:** A login request returned “Invalid email or password.”
- **Finding:** The submitted JSON included a leading space before `MailboxDemo!2026`; password verification correctly treats that as a different password.
- **Correction:** Retried with the exact seeded password. No authentication code change was needed.

## Human review and implementation changes

I supplied the assessment text after confirming it was not available as a workspace file, ran the application, reported the worker environment error, inspected the failed login request, and identified the missing admin row action. The corresponding code changes were made in response to that feedback. This separates my review decisions from the agent-written implementation and records where observed behavior changed the solution.

## Verification record

The initial implementation passed the production build, TypeScript check, ESLint, and 10 state-machine unit tests. PostgreSQL integration testing could not be run because the Docker daemon was unavailable. The worker environment-loading and admin action changes were made afterward; the shell runner then stopped launching processes, so those final changes were not re-verified from this session.

## Time tracking

Elapsed time was not recorded during the work. I have left the phase durations and total unreported rather than present retrospective estimates as measured facts. For an assessment that requires timed Claude Code evidence, record actual elapsed time during that session and append it here alongside the Claude prompts and corrections.

