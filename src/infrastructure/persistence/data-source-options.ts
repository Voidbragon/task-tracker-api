import type { DataSourceOptions } from 'typeorm';
import type { DatabaseConfig } from '../../config/database.config.js';
import { entities } from './entities/index.js';
import { migrations } from './migrations/index.js';

export function dataSourceOptions(database: DatabaseConfig): DataSourceOptions {
  return {
    type: 'postgres',
    host: database.host,
    port: database.port,
    database: database.name,
    username: database.user,
    password: database.password,
    entities,
    migrations,
    synchronize: false,
  };
}
