import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type request from 'supertest';
import { DataSource } from 'typeorm';
import { StorageConfig } from '../../src/config/storage.config.js';
import type { ProjectEntity } from '../../src/infrastructure/persistence/entities/project.entity.js';
import type { TaskEntity } from '../../src/infrastructure/persistence/entities/task.entity.js';
import { as, startApi, type Api } from '../support/api.js';
import { Factory } from '../support/factory.js';
import { emptyDatabase } from '../support/persistence.js';

describe('Attachments', () => {
  const revisionA = Buffer.from('0\nSECTION\n2\nHEADER\n0\nENDSEC\n0\nEOF\n');
  const revisionB = Buffer.from('0\nSECTION\n2\nHEADER\n9\n$ACADVER\n0\nENDSEC\n0\nEOF\n');
  let storagePath: string;
  let storage: StorageConfig;
  let api: Api;
  let factory: Factory;
  let project: ProjectEntity;
  let task: TaskEntity;
  let call: ReturnType<typeof as>;

  beforeAll(async () => {
    storagePath = await mkdtemp(join(tmpdir(), 'task-tracker-attachments-'));
    storage = new StorageConfig(storagePath);
    api = await startApi((builder) => builder.overrideProvider(StorageConfig).useValue(storage));
    factory = new Factory(api.get(DataSource));
  });

  beforeEach(async () => {
    await emptyDatabase(api.get(DataSource));
    await rm(storage.attachmentsPath, { recursive: true, force: true });
    const made = await factory.projectWithMember();
    project = made.project;
    task = await factory.task(project);
    call = as(api, made.member);
  });

  afterAll(async () => {
    await api.close();
    await rm(storagePath, { recursive: true, force: true });
  });

  function attach(content: Buffer, name: string): request.Test {
    return call('post', `/api/tasks/${task.id}/attachments`).attach('file', content, name);
  }

  async function storedFiles(): Promise<string[]> {
    const entries = await readdir(storage.attachmentsPath, {
      recursive: true,
      withFileTypes: true,
    });
    return entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
  }

  it('adds an uploaded revision as the next version and lists the newest one', async () => {
    const created = await attach(revisionA, 'deck-plate.dxf');
    const attachmentId: string = created.body.data.id;

    const added = await call('post', `/api/attachments/${attachmentId}/versions`).attach(
      'file',
      revisionB,
      'deck-plate-rev-b.dxf',
    );
    const listed = await call('get', `/api/tasks/${task.id}/attachments`);
    const versions = await call('get', `/api/attachments/${attachmentId}/versions`);

    expect(added.status).toBe(201);
    expect(added.body.data).toMatchObject({ version: 2, originalName: 'deck-plate-rev-b.dxf' });
    expect(listed.body.data).toMatchObject([
      { id: attachmentId, name: 'deck-plate.dxf', latestVersion: { version: 2 } },
    ]);
    expect(versions.body.data.map((version: { version: number }) => version.version)).toEqual([
      2, 1,
    ]);
  });

  it('downloads an earlier version byte for byte under its original name', async () => {
    const created = await attach(revisionA, 'креслення.dxf');
    const attachmentId: string = created.body.data.id;
    await call('post', `/api/attachments/${attachmentId}/versions`).attach(
      'file',
      revisionB,
      'b.dxf',
    );

    const response = await call('get', `/api/attachments/${attachmentId}/versions/1/content`)
      .buffer(true)
      .parse((res, done) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => done(null, Buffer.concat(chunks)));
      });

    expect(response.status).toBe(200);
    expect(Buffer.compare(response.body, revisionA)).toBe(0);
    expect(response.headers['content-disposition']).toBe(
      `attachment; filename*=UTF-8''${encodeURIComponent('креслення.dxf')}`,
    );
  });

  it('answers a version number the attachment does not have with its own error', async () => {
    const created = await attach(revisionA, 'deck-plate.dxf');

    const response = await call(
      'get',
      `/api/attachments/${created.body.data.id}/versions/2/content`,
    );

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('ATTACHMENT_VERSION_NOT_FOUND');
  });

  it('hides an attachment from a user who is not a member of the project', async () => {
    const created = await attach(revisionA, 'deck-plate.dxf');
    const outsider = await factory.user();

    const response = await as(api, outsider)(
      'get',
      `/api/attachments/${created.body.data.id}/versions`,
    );

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('ATTACHMENT_NOT_FOUND');
  });

  it('removes the files of every version when the attachment is deleted', async () => {
    const created = await attach(revisionA, 'deck-plate.dxf');
    await call('post', `/api/attachments/${created.body.data.id}/versions`).attach(
      'file',
      revisionB,
      'b.dxf',
    );
    const before = await storedFiles();

    const response = await call('delete', `/api/attachments/${created.body.data.id}`);

    const after = await storedFiles();
    expect(response.status).toBe(204);
    expect(before).toHaveLength(2);
    expect(after).toEqual([]);
  });

  it('removes the files of the attachments when their task is deleted', async () => {
    await attach(revisionA, 'deck-plate.dxf');

    await call('delete', `/api/tasks/${task.id}`);

    const after = await storedFiles();
    expect(after).toEqual([]);
  });
});
