import { loadEnvironment } from '#config/environment.js';
import { StorageConfig } from '#config/storage.config.js';
import dataSource from '#infrastructure/persistence/data-source.js';
import { DemoDataSeeder } from './demo-data.seeder.js';

const storage = StorageConfig.fromEnvironment(loadEnvironment());
await dataSource.initialize();
try {
  const seeder = new DemoDataSeeder(dataSource, storage.attachmentsPath);
  await seeder.run();
} finally {
  await dataSource.destroy();
}
