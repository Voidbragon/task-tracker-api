import { TaskAttachmentRepository } from '../../../../src/application/attachments/task-attachment.repository.js';
import { ErrorCode } from '../../../../src/application/common/error-code.js';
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

  it('stores the metadata of a file larger than 2 GiB and reads the size back as a number', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const fiveGibibytes = 5 * 1024 ** 3;

    const created = await attachments.create({
      taskId: task.id,
      uploadedById: null,
      fileName: 'site-scan.e57',
      contentType: 'application/octet-stream',
      sizeBytes: fiveGibibytes,
      storageKey: `tasks/${task.id}/site-scan.e57`,
    });

    const stored = await attachments.findById(created.id);
    expect(stored).toMatchObject({ fileName: 'site-scan.e57', sizeBytes: fiveGibibytes });
  });

  it('refuses an attachment for a task that does not exist', async () => {
    const code = await errorCodeOf(
      attachments.create({
        taskId: '019b0000-0000-7000-8000-00000000ffff',
        uploadedById: null,
        fileName: 'drawing.pdf',
        contentType: 'application/pdf',
        sizeBytes: 1024,
        storageKey: 'tasks/missing/drawing.pdf',
      }),
    );

    expect(code).toBe(ErrorCode.TaskNotFound);
  });

  it('lists only the attachments of the task', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const other = await factory.task(project);
    const drawing = await factory.attachment(task);
    await factory.attachment(other);

    const found = await attachments.findByTask(task.id);

    expect(found.map((attachment) => attachment.id)).toEqual([drawing.id]);
  });
});
