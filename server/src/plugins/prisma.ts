import fp from 'fastify-plugin';
import pkg, { type PrismaClient } from '@prisma/client';
import type { FastifyInstance } from 'fastify';

// @prisma/client is published as CommonJS; under ESM we import the default
// namespace and pull the constructor off it, while keeping the named type.
const { PrismaClient: PrismaClientCtor } = pkg;

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

/**
 * Registers a single shared PrismaClient on the Fastify instance and makes it
 * available everywhere as `fastify.prisma`. Wrapped in `fastify-plugin` so the
 * decorator is NOT encapsulated and is visible to autoloaded routes.
 */
export default fp(
  async (fastify: FastifyInstance) => {
    const prisma = new PrismaClientCtor();
    await prisma.$connect();

    fastify.decorate('prisma', prisma);

    fastify.addHook('onClose', async (instance) => {
      await instance.prisma.$disconnect();
    });
  },
  { name: 'prisma' },
);
