import type { Environment } from './environment.js';

export class DatabaseConfig {
  constructor(
    readonly host: string,
    readonly port: number,
    readonly name: string,
    readonly user: string,
    readonly password: string,
  ) {}

  static fromEnvironment(environment: Environment): DatabaseConfig {
    return new DatabaseConfig(
      environment.DATABASE_HOST,
      environment.DATABASE_PORT,
      environment.DATABASE_NAME,
      environment.DATABASE_USER,
      environment.DATABASE_PASSWORD,
    );
  }
}
