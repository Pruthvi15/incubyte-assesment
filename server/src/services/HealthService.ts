import type { HealthRepository } from '../repositories/HealthRepository.js';

export interface HealthStatus {
  status: string;
  uptime: number;
  database: string;
}

/**
 * Business-logic layer for health checks. Holds no HTTP or DB concerns —
 * it composes repository results into a domain-level status object.
 */
export class HealthService {
  constructor(private readonly healthRepository: HealthRepository) {}

  async check(): Promise<HealthStatus> {
    const dbReachable = await this.healthRepository.ping();

    return {
      status: 'ok',
      uptime: process.uptime(),
      database: dbReachable ? 'connected' : 'disconnected',
    };
  }
}
