import { InvalidOrderTransitionError } from '@/domain/orders/state-machine';

export class ApiError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorResponse(error: unknown): Response {
  if (error instanceof InvalidOrderTransitionError) {
    return Response.json({ error: error.message }, { status: 409 });
  }
  if (error instanceof ApiError) {
    return Response.json({ error: error.message }, { status: error.statusCode });
  }
  if (error instanceof SyntaxError) {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }
  console.error('Unhandled API error:', error);
  return Response.json({ error: 'An unexpected error occurred.' }, { status: 500 });
}
