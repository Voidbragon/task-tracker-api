import {
  AttachmentVersionRepository,
  type NewAttachmentVersion,
} from '#application/attachments/attachment-version.repository.js';
import type { AttachmentEntity } from '#infrastructure/persistence/entities/attachment.entity.js';
import { violatedConstraintOf } from '../../../support/constraint-violation.js';
import { Factory } from '../../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../../support/persistence.js';

describe('TypeOrmAttachmentVersionRepository', () => {
  let persistence: Persistence;
  let versions: AttachmentVersionRepository;
  let factory: Factory;
  let keys = 0;

  function upload(
    attachment: Pick<AttachmentEntity, 'id'>,
    overrides: Partial<NewAttachmentVersion> = {},
  ): NewAttachmentVersion {
    keys += 1;
    return {
      attachmentId: attachment.id,
      originalName: 'deck-plate.dxf',
      contentType: 'image/vnd.dxf',
      sizeBytes: 2048,
      checksumSha256: 'b'.repeat(64),
      storageKey: `test/key-${keys}`,
      metadata: { sheet: 'S-04' },
      uploadedById: null,
      ...overrides,
    };
  }

  beforeAll(async () => {
    persistence = await startPersistence();
    versions = persistence.module.get(AttachmentVersionRepository);
    factory = new Factory(persistence.dataSource);
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  it('numbers the versions of an attachment from 1 upwards', async () => {
    const attachment = await factory.attachment(await factory.task(await factory.project()));

    const first = await versions.addNext(upload(attachment));
    const second = await versions.addNext(upload(attachment));

    expect([first.version, second.version]).toEqual([1, 2]);
  });

  it('keeps the size of a file over 2 GiB as a number', async () => {
    const attachment = await factory.attachment(await factory.task(await factory.project()));
    const added = await versions.addNext(upload(attachment, { sizeBytes: 5_000_000_000 }));

    const found = await versions.find(attachment.id, added.version);

    expect(found?.sizeBytes).toBe(5_000_000_000);
  });

  it('keeps the metadata object as sent', async () => {
    const attachment = await factory.attachment(await factory.task(await factory.project()));
    const metadata = { sheet: 'S-04', revision: 'B', layers: ['steel', 'welds'] };
    await versions.addNext(upload(attachment, { metadata }));

    const found = await versions.find(attachment.id, 1);

    expect(found?.metadata).toEqual(metadata);
  });

  it('refuses a version of an attachment that does not exist', async () => {
    const constraint = await violatedConstraintOf(
      versions.addNext(upload({ id: '019b0000-0000-7000-8000-00000000ffff' })),
    );

    expect(constraint).toBe('attachment_versions_attachment_id_foreign');
  });

  it('lists the versions of an attachment, newest first', async () => {
    const attachment = await factory.attachment(await factory.task(await factory.project()));
    await versions.addNext(upload(attachment));
    await versions.addNext(upload(attachment));

    const listed = await versions.findByAttachment(attachment.id);

    expect(listed.map((version) => version.version)).toEqual([2, 1]);
  });

  it('finds the newest version of each attachment of a task and nothing outside it', async () => {
    const task = await factory.task(await factory.project());
    const drawing = await factory.attachment(task);
    const report = await factory.attachment(task);
    await versions.addNext(upload(drawing));
    const newestDrawing = await versions.addNext(upload(drawing));
    const onlyReport = await versions.addNext(upload(report));
    await factory.version(await factory.attachment(await factory.task(await factory.project())));

    const latest = await versions.findLatestByTask(task.id);

    expect(latest.size).toBe(2);
    expect(latest.get(drawing.id)?.id).toBe(newestDrawing.id);
    expect(latest.get(report.id)?.id).toBe(onlyReport.id);
  });

  it('finds the storage keys of a project, a task or an attachment and nothing outside it', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const attachment = await factory.attachment(task);
    const otherAttachment = await factory.attachment(task);
    const elsewhere = await factory.attachment(await factory.task(await factory.project()));
    const own = await factory.version(attachment);
    const sibling = await factory.version(otherAttachment);
    await factory.version(elsewhere);

    const byProject = await versions.findStorageKeys({ projectId: project.id });
    const byTask = await versions.findStorageKeys({ taskId: task.id });
    const byAttachment = await versions.findStorageKeys({ attachmentId: attachment.id });

    const both = [own.storageKey, sibling.storageKey].toSorted();
    expect(byProject.toSorted()).toEqual(both);
    expect(byTask.toSorted()).toEqual(both);
    expect(byAttachment).toEqual([own.storageKey]);
  });
});
