import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppConfig } from '../../src/config/app.config.js';
import { StorageConfig } from '../../src/config/storage.config.js';
import { as, startApi, type Api } from '../support/api.js';
import { Factory } from '../support/factory.js';
import { emptyDatabase } from '../support/persistence.js';

describe('HTTP contract', () => {
  const apiVersion = { 'X-API-Version': '1' };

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

    it('refuses a bearer token that is not signed by the API', async () => {
      const response = await request(api.getHttpServer())
        .get('/api/projects')
        .set(apiVersion)
        .set('Authorization', 'Bearer any-token');

      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ error: { code: 'UNAUTHENTICATED' } });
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
    let call: ReturnType<typeof as>;
    let projectId: string;
    let taskId: string;

    beforeAll(async () => {
      api = await startApi((builder) =>
        builder.overrideProvider(AppConfig).useValue(new AppConfig(3000, [], false, 16)),
      );
      const dataSource = api.get(DataSource);
      await emptyDatabase(dataSource);
      const factory = new Factory(dataSource);
      const { project, member } = await factory.projectWithMember();
      call = as(api, member);
      const task = await factory.task(project);
      projectId = project.id;
      taskId = task.id;
    });

    afterAll(async () => {
      await api.close();
    });

    it('answers a valid request with the created resource in the data envelope', async () => {
      const response = await call('post', '/api/projects').send({
        key: 'BRIDGE',
        name: 'Pedestrian bridge',
      });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        data: {
          id: expect.any(String),
          key: 'BRIDGE',
          name: 'Pedestrian bridge',
          description: null,
          createdAt: expect.any(String),
          updatedAt: expect.any(String),
        },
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

      expect(response.status).toBe(200);
    });

    it('rejects a page size of 101', async () => {
      const response = await call('get', '/api/projects?perPage=101');

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'perPage' }]);
    });

    it('accepts null to clear an optional field in a partial update', async () => {
      const response = await call('patch', `/api/tasks/${taskId}`).send({ dueDate: null });

      expect(response.status).toBe(200);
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

      expect(response.status).toBe(201);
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

      expect(response.status).toBe(201);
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

      expect(response.status).toBe(201);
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
    let call: ReturnType<typeof as>;
    let taskId: string;

    beforeAll(async () => {
      storagePath = await mkdtemp(join(tmpdir(), 'task-tracker-upload-'));
      storage = new StorageConfig(storagePath);
      api = await startApi((builder) => builder.overrideProvider(StorageConfig).useValue(storage));
      const dataSource = api.get(DataSource);
      await emptyDatabase(dataSource);
      const factory = new Factory(dataSource);
      const { project, member } = await factory.projectWithMember();
      call = as(api, member);
      taskId = (await factory.task(project)).id;
    });

    afterAll(async () => {
      await api.close();
      await rm(storagePath, { recursive: true, force: true });
    });

    function upload(): request.Test {
      return call('post', `/api/tasks/${taskId}/attachments`)
        .field('metadata', '{"sheet":"S-04"}')
        .attach('file', drawing, {
          filename: 'креслення-прогону.dwg',
          contentType: 'image/vnd.dwg',
        });
    }

    it('keeps the name of the file in UTF-8, its type, size and metadata', async () => {
      const response = await upload();

      expect(response.status).toBe(201);
      expect(response.body.data).toMatchObject({
        taskId,
        name: 'креслення-прогону.dwg',
        latestVersion: {
          version: 1,
          originalName: 'креслення-прогону.dwg',
          contentType: 'image/vnd.dwg',
          sizeBytes: drawing.byteLength,
          metadata: { sheet: 'S-04' },
        },
      });
    });

    it('removes the staged copy of the file once the request is answered', async () => {
      const response = await upload();

      const staged = await readdir(storage.stagingPath);
      expect(response.status).toBe(201);
      expect(staged).toEqual([]);
    });

    it('rejects metadata that is not a JSON object', async () => {
      const response = await call('post', `/api/tasks/${taskId}/attachments`)
        .field('metadata', '["S-04"]')
        .attach('file', drawing, 'drawing.dwg');

      expect(response.status).toBe(400);
      expect(response.body.error.details).toMatchObject([{ field: 'metadata' }]);
    });
  });
});
