import { startPersistence, type Persistence } from '../../../support/persistence.js';

describe('Migrations', () => {
  let persistence: Persistence;

  beforeAll(async () => {
    persistence = await startPersistence();
  });

  afterAll(async () => {
    await persistence.dataSource.runMigrations();
    await persistence.module.close();
  });

  it('leaves no table behind when every migration is reverted', async () => {
    const migrationCount = persistence.dataSource.migrations.length;
    for (let reverted = 0; reverted < migrationCount; reverted += 1) {
      await persistence.dataSource.undoLastMigration();
    }

    const tables: { tablename: string }[] = await persistence.dataSource.query(
      "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename",
    );
    expect(tables.map((table) => table.tablename)).toEqual(['migrations']);
  });
});
