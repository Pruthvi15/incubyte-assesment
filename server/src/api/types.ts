import type { FastifyRequest, RouteHandler } from 'fastify';
import type { operations } from '../generated/api.js';

/**
 * Type utilities that turn the OpenAPI spec (via the openapi-typescript
 * `operations` map in `src/generated/api.ts`) into Fastify route types, keyed by
 * `operationId`. This makes handler `request.body` / `request.params` /
 * `request.query` and `reply.send(...)` automatically typed from the spec —
 * no manual generics per route.
 *
 * Regenerate `src/generated/api.ts` with `npm run generate:client` whenever
 * `openapi/openapi.yaml` changes.
 */

/** Every operationId declared in the spec. */
export type OperationId = keyof operations;

/** openapi-typescript emits `never` for absent parts; treat that as `unknown`. */
type NeverToUnknown<T> = [T] extends [never] ? unknown : T;

/** Pull the JSON payload out of a `{ content: { 'application/json': T } }` block. */
type JsonOf<T> = T extends { content: { 'application/json': infer C } } ? C : never;

/** Request body type for an operation (application/json). */
type BodyOf<Op extends OperationId> = operations[Op] extends { requestBody?: infer RB }
  ? NeverToUnknown<JsonOf<RB>>
  : unknown;

/** Path params type for an operation. */
type ParamsOf<Op extends OperationId> = operations[Op] extends {
  parameters: { path?: infer P };
}
  ? NeverToUnknown<P>
  : unknown;

/** Query string type for an operation. */
type QueryOf<Op extends OperationId> = operations[Op] extends {
  parameters: { query?: infer Q };
}
  ? NeverToUnknown<Q>
  : unknown;

/** Successful (200) response payload type for an operation. */
type ReplyOf<Op extends OperationId> = operations[Op] extends { responses: infer R }
  ? R extends { 200: infer Ok }
    ? NeverToUnknown<JsonOf<Ok>>
    : unknown
  : unknown;

/** The Fastify RouteGeneric derived from an operation. */
export interface RouteGenericOf<Op extends OperationId> {
  Body: BodyOf<Op>;
  Params: ParamsOf<Op>;
  Querystring: QueryOf<Op>;
  Reply: ReplyOf<Op>;
}

/** A fully-typed request for an operation (typed body/params/query). */
export type TypedRequest<Op extends OperationId> = FastifyRequest<RouteGenericOf<Op>>;

/** A fully-typed route handler for an operation (typed request + reply). */
export type Handler<Op extends OperationId> = RouteHandler<RouteGenericOf<Op>>;

/**
 * The shape openapi-glue expects as `serviceHandlers`: one handler per
 * operationId, each typed from the spec. `ApiService implements ServiceHandlers`
 * gives a compile-time guarantee that every documented operation is implemented
 * with the correct signature.
 */
export type ServiceHandlers = {
  [Op in OperationId]: Handler<Op>;
};
