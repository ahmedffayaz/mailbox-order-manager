# Architecture and design patterns

## Layered application and service layer

**Where:** `src/app/api/**/route.ts`, `src/services/`, `src/repositories/`, `src/domain/`.

Route handlers translate HTTP input into calls to the application layer and format responses. Order creation, retry, and transitions live in `order.service.ts`; persistence queries live in `order.repository.ts`. Zod schemas validate the boundary, while the domain state machine owns transition rules. This keeps business rules out of React and HTTP glue and gives the integration test a direct service entry point.

**Alternative rejected:** placing Prisma calls and lifecycle rules directly in route handlers. That couples the behavior to HTTP and makes worker reuse and focused testing harder.

## State machine

**Where:** `src/domain/orders/state-machine.ts` and `src/services/order.service.ts`.

The pure state machine defines `PENDING → PROVISIONING → ACTIVE | FAILED` and `FAILED → PENDING`. Service transitions validate before updating and write the corresponding audit event in the same database transaction. The unit test covers allowed and rejected edges.

**Alternative rejected:** scattered status checks in UI and route code. That approach permits different callers to implement different rules.

## Strategy

**Where:** `src/worker/provider.ts`.

`MailboxProvisioner` is the provider contract. Google and Microsoft mock implementations can be selected by `getProvisioner` without changing order processing. The implementations simulate latency and configurable random failures.

**Alternative rejected:** provider-specific branches in the processor for every provider operation. That would make adding a real provider leak its details into orchestration code.

## Database-backed queue and worker

**Where:** `src/worker/queue.repository.ts`, `src/worker/order.processor.ts`, `src/worker/index.ts`.

The queue is the set of `PENDING` orders in PostgreSQL. A short transaction selects one row with `FOR UPDATE SKIP LOCKED`, marks it `PROVISIONING`, and records the transition before releasing the lock. Multiple workers can claim different rows; a row already claimed is no longer eligible, so the same order is not processed by two workers. Provider calls happen after the transaction, outside the row lock.

**Alternative rejected:** an in-memory queue, which would lose pending work on restart and cannot coordinate separate worker processes.

## Repository and transaction boundary

**Where:** `src/repositories/order.repository.ts`, `src/services/order.service.ts`, Prisma models.

The repository centralizes common reads and initial aggregate creation. Prisma transactions keep the order status update and audit write together. The unique `(customerId, idempotencyKey)` constraint is the final concurrency guard for duplicate client submissions; if a concurrent create wins, the service returns that existing order.

**Alternative rejected:** relying only on a client-generated key or a prior lookup. Either alone has a race window when two requests arrive together.

## Shared API client and endpoint registry

**Where:** `src/lib/api/endpoints.ts`, `src/lib/api/api.ts`.

The frontend uses a single endpoint map and JSON request helper for login, order creation, logout, and retry. This keeps URL strings and common response error handling out of components.

**Alternative rejected:** embedding fetch calls and route strings in each form or button, which duplicates response handling and makes routes harder to update.

## Authentication and authorization

**Where:** `src/lib/auth/`, `src/services/auth.service.ts`, API guards, workspace layout.

Passwords are verified using bcrypt. A signed, HTTP-only, same-site cookie carries the minimum session identity; server-side page and API guards enforce the customer/admin split. Order reads are scoped by customer ID in the query itself.

**Alternative rejected:** client-only role checks, because hiding a link does not protect an API or a record.

## Error handling and validation

**Where:** `src/domain/orders/order.schemas.ts`, `src/lib/http/api-error.ts`, route handlers.

Zod validates request payloads and filters. `ApiError` carries a consistent public message and status code; unexpected exceptions are logged and return a generic 500 response rather than exposing internals.

**Alternative rejected:** ad hoc error response shapes in each endpoint.
