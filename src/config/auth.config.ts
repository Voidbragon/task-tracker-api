import type { Environment } from './environment.js';

export class AuthConfig {
  constructor(
    readonly jwtSecret: string,
    readonly tokenTtlSeconds: number,
    readonly demoLoginEnabled: boolean,
  ) {}

  static fromEnvironment(environment: Environment): AuthConfig {
    if (environment.JWT_SECRET === undefined) {
      throw new Error('Invalid environment configuration\nJWT_SECRET must be set');
    }
    return new AuthConfig(
      environment.JWT_SECRET,
      environment.JWT_TTL_SECONDS,
      environment.DEMO_LOGIN_ENABLED,
    );
  }
}
