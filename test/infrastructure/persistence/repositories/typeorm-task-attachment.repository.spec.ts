import { TaskAttachmentRepository } from '../../../../src/application/attachments/task-attachment.repository.js';
import { ErrorCode } from '../../../../src/application/common/error-code.js';
import { TaskAttachmentVersionEntity } from '../../../../src/infrastructure/persistence/entities/task-attachment-version.entity.js';
import { errorCodeOf } from '../../../support/application-error.js';
import { Factory } from '../../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../../support/persistence.js';

describe('TypeOrmTaskAttachmentRepository', () => {
  let persistence: Persistence;
  let attachments: TaskAttachmentRepository;
  let factory: Factory;

  beforeAll(async () => {
    persistence = await startPersistence();
    attachments = persistence.module.get(TaskAttachmentRepository);
    factory = new Factory(persistence.dataSource);
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  it('creates an attachment of a task', async () => {
    const task = await factory.task(await factory.project());

    const created = await attachments.create({ taskId: task.id, name: 'Deck plate (rev. B).dwg' });

    const found = await attachments.findById(created.id);
    expect(found).toMatchObject({ taskId: task.id, name: 'Deck plate (rev. B).dwg' });
  });

  it('refuses an attachment of a task that does not exist', async () => {
    const code = await errorCodeOf(
      attachments.create({ taskId: '019b0000-0000-7000-8000-00000000ffff', name: 'a.pdf' }),
    );

    expect(code).toBe(ErrorCode.TaskNotFound);
  });

  it('lists the attachments of one task, oldest first', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const first = await factory.attachment(task, { createdAt: new Date('2026-01-01T00:00:00Z') });
    const second = await factory.attachment(task, { createdAt: new Date('2026-02-01T00:00:00Z') });
    await factory.attachment(await factory.task(project));

    const listed = await attachments.findByTask(task.id);

    expect(listed.map((attachment) => attachment.id)).toEqual([first.id, second.id]);
  });

  it('moves the update time forward when touched', async () => {
    const task = await factory.task(await factory.project());
    const attachment = await factory.attachment(task, {
      updatedAt: new Date('2026-01-01T00:00:00Z'),
    });

    await attachments.touch(attachment.id);

    const touched = await attachments.findById(attachment.id);
    expect(touched?.updatedAt.getTime()).toBeGreaterThan(attachment.updatedAt.getTime());
  });

  it('deletes an attachment together with its versions', async () => {
    const task = await factory.task(await factory.project());
    const attachment = await factory.attachment(task);
    await factory.version(attachment);

    const deleted = await attachments.delete(attachment.id);

    const versions = await persistence.dataSource.manager.countBy(TaskAttachmentVersionEntity, {
      attachmentId: attachment.id,
    });
    expect(deleted).toBe(true);
    expect(versions).toBe(0);
  });
});
