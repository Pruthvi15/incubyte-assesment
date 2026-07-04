import createClient, { type Client } from 'openapi-fetch';

// `paths` is generated from openapi/openapi.yaml by `npm run generate:client`.
// Run that script before importing this module for the first time.
import type { paths } from '../generated/api.js';

/**
 * Factory for a fully-typed API client derived from the OpenAPI spec.
 *
 * Types come straight from the spec, so request paths, params and response
 * bodies are checked at compile time and stay in sync with the server.
 *
 * @example
 *   const api = createApiClient('http://localhost:3000');
 *   const { data } = await api.GET('/health');
 */
export function createApiClient(baseUrl: string): Client<paths> {
  return createClient<paths>({ baseUrl });
}

export type ApiClient = Client<paths>;
