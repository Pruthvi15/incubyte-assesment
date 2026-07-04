/**
 * Lightweight HTTP-aware error. Services throw these to signal a specific
 * status code; the Fastify error handler (see `app.ts`) serializes them into
 * the OpenAPI `Error` shape. Keeps the service layer free of Fastify types
 * while still controlling the response status.
 */
export class HttpError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export class NotFoundError extends HttpError {
  constructor(message = 'Resource not found') {
    super(404, message);
    this.name = 'NotFoundError';
  }
}
