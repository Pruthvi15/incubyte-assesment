import { config as loadDotenv } from 'dotenv';

loadDotenv();

/**
 * Typed, validated view over `process.env`.
 *
 * Encapsulates environment parsing so the rest of the app never reads
 * `process.env` directly. Instantiated once and exported as a singleton.
 */
export class Env {
  readonly host: string;
  readonly port: number;
  readonly logLevel: string;
  readonly databaseUrl: string;
  readonly nodeEnv: string;
  readonly corsOrigin: string[];

  constructor(source: NodeJS.ProcessEnv = process.env) {
    this.nodeEnv = source.NODE_ENV ?? 'development';
    this.host = source.HOST ?? '0.0.0.0';
    this.port = Number.parseInt(source.PORT ?? '3000', 10);
    this.logLevel = source.LOG_LEVEL ?? 'info';
    this.databaseUrl = source.DATABASE_URL ?? 'file:./dev.db';
    this.corsOrigin = (source.CORS_ORIGIN ?? '')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    if (Number.isNaN(this.port)) {
      throw new Error(`Invalid PORT value: ${source.PORT}`);
    }
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }
}

export const env = new Env();
