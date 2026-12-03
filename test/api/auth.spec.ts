import request from 'supertest';
import { DataSource } from 'typeorm';
import { AuthConfig } from '../../src/config/auth.config.js';
import { UserEntity } from '../../src/infrastructure/persistence/entities/user.entity.js';
import { startApi, type Api } from '../support/api.js';
import { Factory } from '../support/factory.js';
import { emptyDatabase } from '../support/persistence.js';

describe('Demo sign-in', () => {
  const apiVersion = { 'X-API-Version': '1' };
  let api: Api;
  let factory: Factory;

  function demoLogin(email: string): request.Test {
    return request(api.getHttpServer())
      .post('/api/auth/demo-login')
      .set(apiVersion)
      .send({ email });
  }

  beforeAll(async () => {
    api = await startApi((builder) =>
      builder.overrideProvider(AuthConfig).useValue(new AuthConfig('s'.repeat(32), 3600, true)),
    );
    factory = new Factory(api.get(DataSource));
  });

  beforeEach(async () => {
    await emptyDatabase(api.get(DataSource));
  });

  afterAll(async () => {
    await api.close();
  });

  it('gives a token that opens the protected endpoints', async () => {
    await factory.user({ email: 'olena.kovalenko@example.com' });
    const login = await demoLogin('Olena.Kovalenko@example.com');

    const projects = await request(api.getHttpServer())
      .get('/api/projects')
      .set(apiVersion)
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);

    expect(login.status).toBe(200);
    expect(login.body.data).toMatchObject({ tokenType: 'Bearer', expiresAt: expect.any(String) });
    expect(projects.status).toBe(200);
  });

  it('refuses an email no user has', async () => {
    const response = await demoLogin('nobody@example.com');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('USER_NOT_FOUND');
  });

  it('stops accepting the token of a user who was deleted', async () => {
    const user = await factory.user();
    const login = await demoLogin(user.email);
    await api.get(DataSource).manager.delete(UserEntity, { id: user.id });

    const response = await request(api.getHttpServer())
      .get('/api/projects')
      .set(apiVersion)
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);

    expect(response.status).toBe(401);
  });

  describe('when the deployment turns it off', () => {
    let closedApi: Api;

    beforeAll(async () => {
      closedApi = await startApi((builder) =>
        builder.overrideProvider(AuthConfig).useValue(new AuthConfig('s'.repeat(32), 3600, false)),
      );
    });

    afterAll(async () => {
      await closedApi.close();
    });

    it('refuses to sign anyone in', async () => {
      const user = await factory.user();

      const response = await request(closedApi.getHttpServer())
        .post('/api/auth/demo-login')
        .set(apiVersion)
        .send({ email: user.email });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });
  });
});
