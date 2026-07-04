import type { PrismaClient } from '@prisma/client';

/**
 * Data-access layer for health checks.
 *
 * Repositories are the only classes that talk to Prisma directly; services and
 * controllers depend on this abstraction, never on the raw client.
 */
export class HealthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Runs a trivial query to confirm the database connection is alive.
   * Returns true when reachable, false otherwise.
   */
  async ping(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
