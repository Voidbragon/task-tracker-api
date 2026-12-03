import { DataSource } from 'typeorm';
import { DatabaseConfig } from '../../src/config/database.config.js';
import { loadEnvironment } from '../../src/config/environment.js';
import { dataSourceOptions } from '../../src/infrastructure/persistence/data-source-options.js';

export default async function setup(): Promise<void> {
  const database = DatabaseConfig.fromEnvironment(loadEnvironment());
  if (!database.name.endsWith('_test')) {
    throw new Error(
      `Refusing to reset "${database.name}": tests only run against a database named *_test`,
    );
  }
  const dataSource = new DataSource(dataSourceOptions(database));
  await dataSource.initialize();
  try {
    await dataSource.query('DROP SCHEMA public CASCADE');
    await dataSource.query('CREATE SCHEMA public');
    await dataSource.runMigrations();
  } finally {
    await dataSource.destroy();
  }
}
