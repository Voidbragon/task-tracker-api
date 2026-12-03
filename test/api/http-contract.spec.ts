import { createHash } from 'node:crypto';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import type {
  AttachmentDto,
  UploadAttachmentData,
} from '../../src/application/attachments/attachment.dto.js';
import { AttachmentService } from '../../src/application/attachments/attachment.service.js';
import type { Actor } from '../../src/application/common/actor.js';
import { AppConfig } from '../../src/config/app.config.js';
import { StorageConfig } from '../../src/config/storage.config.js';
import { signedIn, startApi, type Api } from '../support/api.js';

class EchoingAttachmentService extends AttachmentService {
  async list(): Promise<AttachmentDto[]> {
    return [];
  }

  async upload(_actor: Actor, taskId: string, file: UploadAttachmentData): Promise<AttachmentDto> {
    const staged = await readFile(file.stagedPath);
    const attachment = {
      id: '019b0000-0000-7000-8000-000000000301',
      taskId,
      name: file.name,
      slug: 'drawing-dwg',
      version: 1,
      metaData: {
        contentType: file.contentType,
        sizeBytes: file.sizeBytes,
        storageKey: `tasks/${taskId}/drawing-dwg/1`,
        sha256: createHash('sha256').update(staged).digest('hex'),
      },
      downloadUrl: 'https://files.invalid/drawing',
      uploadedBy: {
        id: '019b0000-0000-7000-8000-000000000001',
        email: 'olena.kovalenko@example.com',
        fullName: 'Olena Kovalenko',
        passwordHash: 'not for clients',
      },
      createdAt: new Date('2026-12-03T10:00:00.000Z'),
    };
    return attachment;
  }

  async delete(): Promise<void> {}
}

describe('HTTP contract', () => {
  const apiVersion = { 'X-API-Version': '1' };
  const projectId = '019b0000-0000-7000-8000-000000000101';
  const taskId = '019b0000-0000-7000-8000-000000000201';

  describe('without a verified access token', () => {
    let api: Api;

    beforeAll(async () => {
      api = await startApi();
    });

    afterAll(async () => {
      await api.close();
    });

    it('answers the health check without credentials or a version header', async () => {
      const response = await request(api.getHttpServer()).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: { status: 'ok' } });
    });

    it('refuses a protected endpoint called without a token', async () => {
      const response = await request(api.getHttpServer()).get('/api/projects').set(apiVersion);

      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ error: { code: 'UNAUTHENTICATED' } });
    });

    it('refuses a token sent in another authorization scheme', async () => {
      const response = await request(api.getHttpServer())
        .get('/api/projects')
        .set(apiVersion)
        .set('Authorization', 'Basic dXNlcjpwYXNz');

      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ error: { code: 'UNAUTHENTICATED' } });
    });

    it('says that token verification is not implemented when a bearer token is sent', async () => {
      const response = await request(api.getHttpServer())
        .get('/api/projects')
        .set(apiVersion)
        .set('Authorization', 'Bearer any-token');

      expect(response.status).toBe(501);
      expect(response.body).toMatchObject({ error: { code: 'NOT_IMPLEMENTED' } });
    });

    it('does not route a versioned endpoint called without the version header', async () => {
      const response = await request(api.getHttpServer()).get('/api/projects');

      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({ error: { code: 'ROUTE_NOT_FOUND' } });
    });

    it('does not route a version of the API that does not exist', async () => {
      const response = await request(api.getHttpServer())
        .get('/api/projects')
        .set('X-API-Version', '2');

      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({ error: { code: 'ROUTE_NOT_FOUND' } });
    });

    it('answers an unknown path in the error shape', async () => {
      const response = await request(api.getHttpServer()).get('/api/unknown');

      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({ error: { code: 'ROUTE_NOT_FOUND' } });
    });
  });

  describe('for a signed-in user', () => {
    let api: Api;

    beforeAll(async () => {
      api = await startApi((builder) =>
        signedIn(builder)
          .overrideProvider(AppConfig)
          .useValue(new AppConfig(3000, [], false, 16)),
      );
    });

    afterAll(async () => {
      await api.close();
    });

    function call(method: 'get' | 'post' | 'patch', path: string): request.Test {
      const server = request(api.getHttpServer());
      return server[method](path).set(apiVersion).set('Authorization', 'Bearer token');
    }

    it('reaches the unimplemented use case with a valid request', async () => {
      const response = await call('post', '/api/projects').send({
        key: 'BRIDGE',
        name: 'Pedestrian bridge',
      });

      expect(response.status).toBe(501);
      expect(response.body).toEqual({
        error: { code: 'NOT_IMPLEMENTED', message: 'Creating a project is not implemented yet' },
      });
    });

    it('lists every rejected field of an invalid body', async () => {
      const response = await call('post', '/api/projects').send({ key: 'bridge', name: '   ' });

      const details: { field: string }[] = response.body.error.details;
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_FAILED');
      expect(details.map((detail) => detail.field).toSorted()).toEqual(['key', 'name']);
    });

    it('rejects a field the contract does not declare', async () => {
      const response = await call('post', '/api/projects').send({
        key: 'BRIDGE',
        name: 'Pedestrian bridge',
        ownerId: '019b0000-0000-7000-8000-000000000002',
      });

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'ownerId' }]);
    });

    it('rejects a path id that is not a UUID', async () => {
      const response = await call('get', '/api/projects/42');

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'projectId' }]);
    });

    it('accepts a page size of 100', async () => {
      const response = await call('get', '/api/projects?perPage=100');

      expect(response.status).toBe(501);
    });

    it('rejects a page size of 101', async () => {
      const response = await call('get', '/api/projects?perPage=101');

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'perPage' }]);
    });

    it('accepts null to clear an optional field in a partial update', async () => {
      const response = await call('patch', `/api/tasks/${taskId}`).send({ dueDate: null });

      expect(response.status).toBe(501);
    });

    it('rejects null for a field that cannot be empty in a partial update', async () => {
      const response = await call('patch', `/api/tasks/${taskId}`).send({ title: null });

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'title' }]);
    });

    it('accepts a deadline that is a real calendar date', async () => {
      const response = await call('post', `/api/projects/${projectId}/tasks`).send({
        title: 'Issue drawings',
        dueDate: '2027-02-28',
      });

      expect(response.status).toBe(501);
    });

    it('rejects a deadline on a day that does not exist', async () => {
      const response = await call('post', `/api/projects/${projectId}/tasks`).send({
        title: 'Issue drawings',
        dueDate: '2027-02-30',
      });

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'dueDate' }]);
    });

    it('rejects a deadline that carries a time', async () => {
      const response = await call('post', `/api/projects/${projectId}/tasks`).send({
        title: 'Issue drawings',
        dueDate: '2027-02-28T10:00:00Z',
      });

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'dueDate' }]);
    });

    it('takes an uploaded file within the size limit', async () => {
      const response = await call('post', `/api/tasks/${taskId}/attachments`).attach(
        'file',
        Buffer.alloc(16),
        'drawing.pdf',
      );

      expect(response.status).toBe(501);
    });

    it('rejects an uploaded file one byte over the size limit', async () => {
      const response = await call('post', `/api/tasks/${taskId}/attachments`).attach(
        'file',
        Buffer.alloc(17),
        'drawing.pdf',
      );

      expect(response.status).toBe(413);
      expect(response.body).toMatchObject({ error: { code: 'FILE_TOO_LARGE' } });
    });

    it('rejects an upload request without a file', async () => {
      const response = await call('post', `/api/tasks/${taskId}/attachments`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_FAILED');
      expect(response.body.error.details).toMatchObject([{ field: 'file' }]);
    });

    it('rejects an empty uploaded file', async () => {
      const response = await call('post', `/api/tasks/${taskId}/attachments`).attach(
        'file',
        Buffer.alloc(0),
        'drawing.pdf',
      );

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'file' }]);
    });

    it('takes an uploaded file with a name of 255 characters', async () => {
      const response = await call('post', `/api/tasks/${taskId}/attachments`).attach(
        'file',
        Buffer.alloc(16),
        `${'a'.repeat(251)}.pdf`,
      );

      expect(response.status).toBe(501);
    });

    it('rejects an uploaded file with a name of 256 characters', async () => {
      const response = await call('post', `/api/tasks/${taskId}/attachments`).attach(
        'file',
        Buffer.alloc(16),
        `${'a'.repeat(252)}.pdf`,
      );

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'file' }]);
    });

    it('rejects an uploaded file with a content type of 256 characters', async () => {
      const response = await call('post', `/api/tasks/${taskId}/attachments`).attach(
        'file',
        Buffer.alloc(16),
        { filename: 'drawing.pdf', contentType: `application/${'a'.repeat(244)}` },
      );

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'file' }]);
    });
  });

  describe('for an upload that reaches the use case', () => {
    const drawing = Buffer.from('0 SECTION 2 HEADER 0 ENDSEC 0 EOF');
    let storagePath: string;
    let storage: StorageConfig;
    let api: Api;

    beforeAll(async () => {
      storagePath = await mkdtemp(join(tmpdir(), 'task-tracker-upload-'));
      storage = new StorageConfig(storagePath);
      api = await startApi((builder) =>
        signedIn(builder)
          .overrideProvider(StorageConfig)
          .useValue(storage)
          .overrideProvider(AttachmentService)
          .useClass(EchoingAttachmentService),
      );
    });

    afterAll(async () => {
      await api.close();
      await rm(storagePath, { recursive: true, force: true });
    });

    function upload(): request.Test {
      return request(api.getHttpServer())
        .post(`/api/tasks/${taskId}/attachments`)
        .set(apiVersion)
        .set('Authorization', 'Bearer token')
        .attach('file', drawing, {
          filename: 'креслення-прогону.dwg',
          contentType: 'image/vnd.dwg',
        });
    }

    it('hands over the name of the file in UTF-8, its type and its size', async () => {
      const response = await upload();

      expect(response.status).toBe(201);
      expect(response.body.data).toMatchObject({
        taskId,
        name: 'креслення-прогону.dwg',
        metaData: { contentType: 'image/vnd.dwg', sizeBytes: drawing.byteLength },
      });
    });

    it('stages the bytes of the file on disk for the use case and removes them afterwards', async () => {
      const stagedBefore = await readdir(storage.stagingPath);

      const response = await upload();

      const stagedAfter = await readdir(storage.stagingPath);
      expect(response.status).toBe(201);
      expect(stagedBefore).toEqual([]);
      expect(stagedAfter).toEqual([]);
    });

    it('answers only the fields the response serializer declares', async () => {
      const response = await upload();

      expect(response.body).toEqual({
        data: {
          id: '019b0000-0000-7000-8000-000000000301',
          taskId,
          name: 'креслення-прогону.dwg',
          slug: 'drawing-dwg',
          version: 1,
          metaData: { contentType: 'image/vnd.dwg', sizeBytes: drawing.byteLength },
          downloadUrl: 'https://files.invalid/drawing',
          uploadedBy: {
            id: '019b0000-0000-7000-8000-000000000001',
            email: 'olena.kovalenko@example.com',
            fullName: 'Olena Kovalenko',
          },
          createdAt: '2026-12-03T10:00:00.000Z',
        },
      });
    });
  });
});
