import {
  TaskAttachmentRepository,
  type NewTaskAttachment,
} from '../../../../src/application/attachments/task-attachment.repository.js';
import { ErrorCode } from '../../../../src/application/common/error-code.js';
import { errorCodeOf } from '../../../support/application-error.js';
import { Factory } from '../../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../../support/persistence.js';

function drawingOf(taskId: string, sizeBytes: number = 1024): NewTaskAttachment {
  return {
    taskId,
    uploadedById: null,
    name: 'Deck plate (rev. B).dwg',
    slug: 'deck-plate-rev-b-dwg',
    metaData: {
      contentType: 'image/vnd.dwg',
      sizeBytes,
      storageKey: `tasks/${taskId}/deck-plate-rev-b-dwg`,
    },
  };
}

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

  it('reads back the metadata of a stored file, extra keys included', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const drawing = drawingOf(task.id);
    const metaData = { ...drawing.metaData, sheetCount: 12 };

    const created = await attachments.create({ ...drawing, metaData });

    const stored = await attachments.findById(created.id);
    expect(stored).toMatchObject({ name: drawing.name, slug: drawing.slug, version: 1, metaData });
  });

  it('keeps the size of a file larger than 2 GiB', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const fiveGibibytes = 5 * 1024 ** 3;

    const created = await attachments.create(drawingOf(task.id, fiveGibibytes));

    const stored = await attachments.findById(created.id);
    expect(stored?.metaData.sizeBytes).toBe(fiveGibibytes);
  });

  it('numbers the uploads of the same file to a task as consecutive versions', async () => {
    const project = await factory.project();
    const task = await factory.task(project);

    const first = await attachments.create(drawingOf(task.id));
    const second = await attachments.create(drawingOf(task.id));

    expect([first.version, second.version]).toEqual([1, 2]);
  });

  it('starts the versions of a file again in another task', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const other = await factory.task(project);
    await attachments.create(drawingOf(task.id));

    const created = await attachments.create(drawingOf(other.id));

    expect(created.version).toBe(1);
  });

  it('refuses an attachment for a task that does not exist', async () => {
    const code = await errorCodeOf(
      attachments.create(drawingOf('019b0000-0000-7000-8000-00000000ffff')),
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
