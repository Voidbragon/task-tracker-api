import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TaskAttachmentVersionEntity } from '../../../../src/infrastructure/persistence/entities/task-attachment-version.entity.js';
import { ProjectEntity } from '../../../../src/infrastructure/persistence/entities/project.entity.js';
import { TaskCommentEntity } from '../../../../src/infrastructure/persistence/entities/task-comment.entity.js';
import { TaskEntity } from '../../../../src/infrastructure/persistence/entities/task.entity.js';
import { UserEntity } from '../../../../src/infrastructure/persistence/entities/user.entity.js';
import { demoData } from '../../../../src/infrastructure/persistence/seeds/demo-data.js';
import { DemoDataSeeder } from '../../../../src/infrastructure/persistence/seeds/demo-data.seeder.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../../support/persistence.js';

describe('DemoDataSeeder', () => {
  let persistence: Persistence;
  let seeder: DemoDataSeeder;
  let attachmentsPath: string;

  beforeAll(async () => {
    persistence = await startPersistence();
    attachmentsPath = await mkdtemp(join(tmpdir(), 'task-tracker-seed-'));
    seeder = new DemoDataSeeder(persistence.dataSource, attachmentsPath);
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
  });

  afterAll(async () => {
    await persistence.module.close();
    await rm(attachmentsPath, { recursive: true, force: true });
  });

  it('fills an empty database with the demo data', async () => {
    await seeder.run();

    const manager = persistence.dataSource.manager;
    const users = await manager.count(UserEntity);
    const tasks = await manager.count(TaskEntity);
    const comments = await manager.count(TaskCommentEntity);
    expect(users).toBe(demoData.users.length);
    expect(tasks).toBe(demoData.tasks.length);
    expect(comments).toBe(demoData.taskComments.length);
  });

  it('adds nothing and overwrites nothing when it runs again', async () => {
    const manager = persistence.dataSource.manager;
    await seeder.run();
    await manager.update(ProjectEntity, { key: 'BRIDGE' }, { name: 'Renamed by hand' });

    await seeder.run();

    const tasks = await manager.count(TaskEntity);
    const bridge = await manager.findOneByOrFail(ProjectEntity, { key: 'BRIDGE' });
    expect(tasks).toBe(demoData.tasks.length);
    expect(bridge.name).toBe('Renamed by hand');
  });

  it('writes the file of every seeded version with the checksum recorded for it', async () => {
    await seeder.run();

    const versions = await persistence.dataSource.manager.find(TaskAttachmentVersionEntity);
    const checksums = await Promise.all(
      versions.map(async (version) => {
        const content = await readFile(join(attachmentsPath, version.storageKey));
        return createHash('sha256').update(content).digest('hex');
      }),
    );
    expect(versions).toHaveLength(demoData.taskAttachmentVersions.length);
    expect(checksums).toEqual(versions.map((version) => version.checksumSha256));
  });
});
