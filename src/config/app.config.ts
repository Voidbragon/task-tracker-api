import type { Environment } from './environment.js';

export class AppConfig {
  constructor(
    readonly port: number,
    readonly corsOrigins: string[],
    readonly swaggerEnabled: boolean,
    readonly attachmentMaxSizeBytes: number,
  ) {}

  static fromEnvironment(environment: Environment): AppConfig {
    const corsOrigins = environment.CORS_ORIGINS.split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin !== '');
    return new AppConfig(
      environment.APP_PORT,
      corsOrigins,
      environment.SWAGGER_ENABLED,
      environment.ATTACHMENT_MAX_SIZE_BYTES,
    );
  }
}
