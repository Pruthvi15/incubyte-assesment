import { bundle, createConfig } from '@redocly/openapi-core';
import type { OpenAPIV3 } from 'openapi-types';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Absolute path to the root OpenAPI document (which $refs the entity files). */
export const SPEC_PATH = join(__dirname, '..', '..', 'openapi', 'openapi.yaml');

/**
 * Loads the entity-split OpenAPI spec and bundles it into a single in-memory
 * document.
 *
 * The spec is authored across several files (openapi.yaml + employee.yaml,
 * system.yaml, common.yaml) that reference each other with external `$ref`s.
 * Neither fastify-openapi-glue nor @fastify/swagger resolves cross-file refs on
 * their own, so we resolve them here with Redocly's bundler (already available
 * via openapi-typescript). External refs are inlined while internal ones are
 * preserved, yielding one self-contained document both consumers can use.
 */
export async function loadSpec(): Promise<OpenAPIV3.Document> {
  const config = await createConfig({});
  const result = await bundle({ ref: SPEC_PATH, config, dereference: false });
  return result.bundle.parsed as OpenAPIV3.Document;
}
