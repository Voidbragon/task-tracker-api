import { UserRepository } from '../../../../src/application/users/user.repository.js';
import { Factory } from '../../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../../support/persistence.js';

describe('TypeOrmUserRepository', () => {
  let persistence: Persistence;
  let users: UserRepository;
  let factory: Factory;

  beforeAll(async () => {
    persistence = await startPersistence();
    users = persistence.module.get(UserRepository);
    factory = new Factory(persistence.dataSource);
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  it('finds the users with the given ids and skips ids that do not exist', async () => {
    const first = await factory.user();
    const second = await factory.user();
    await factory.user();

    const found = await users.findByIds([
      first.id,
      second.id,
      '019b0000-0000-7000-8000-00000000ffff',
    ]);

    expect(found.map((user) => user.id).toSorted()).toEqual([first.id, second.id].toSorted());
  });

  it('returns no users for an empty list of ids', async () => {
    await factory.user();

    const found = await users.findByIds([]);

    expect(found).toEqual([]);
  });
});
