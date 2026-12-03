import { startPersistence, type Persistence } from '../../support/persistence.js';

describe('Schema', () => {
  let persistence: Persistence;

  beforeAll(async () => {
    persistence = await startPersistence();
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  it('is built by the migrations exactly as the entities declare it', async () => {
    const pending = await persistence.dataSource.driver.createSchemaBuilder().log();

    expect(pending.upQueries.map(({ query }) => query)).toEqual([]);
  });
});
