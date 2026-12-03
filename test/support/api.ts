import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import type { App } from 'supertest/types.js';
import { configureHttpApplication } from '../../src/api/configure-http-application.js';
import { AppModule } from '../../src/app.module.js';
import { Authenticator } from '../../src/application/auth/authenticator.js';
import type { Actor } from '../../src/application/common/actor.js';

export type Api = INestApplication<App>;

class SignedInAuthenticator extends Authenticator {
  async authenticate(): Promise<Actor> {
    return { userId: '019b0000-0000-7000-8000-000000000001' };
  }
}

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

export function signedIn(builder: TestingModuleBuilder): TestingModuleBuilder {
  return builder.overrideProvider(Authenticator).useClass(SignedInAuthenticator);
}
