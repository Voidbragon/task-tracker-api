import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { configureHttpApplication } from '../../src/api/configure-http-application.js';
import { AppModule } from '../../src/app.module.js';
import { AccessTokenIssuer } from '../../src/application/auth/access-token-issuer.js';
import type { UserEntity } from '../../src/infrastructure/persistence/entities/user.entity.js';

export type Api = INestApplication<App>;

type Method = 'get' | 'post' | 'patch' | 'delete';

export async function startApi(
  customize: (builder: TestingModuleBuilder) => TestingModuleBuilder = (builder) => builder,
): Promise<Api> {
  const builder = Test.createTestingModule({ imports: [AppModule] });
  const module = await customize(builder).compile();
  const app: Api = module.createNestApplication();
  configureHttpApplication(app);
  await app.init();
  return app;
}

export function as(api: Api, user: Pick<UserEntity, 'id'>) {
  const token = api.get(AccessTokenIssuer).issue(user.id).token;
  return (method: Method, path: string): request.Test => {
    const server = request(api.getHttpServer());
    return server[method](path).set('X-API-Version', '1').set('Authorization', `Bearer ${token}`);
  };
}
