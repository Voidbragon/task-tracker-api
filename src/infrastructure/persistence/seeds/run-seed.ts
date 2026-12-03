import dataSource from '../data-source.js';
import { DemoDataSeeder } from './demo-data.seeder.js';

await dataSource.initialize();
try {
  const seeder = new DemoDataSeeder(dataSource);
  await seeder.run();
} finally {
  await dataSource.destroy();
}
