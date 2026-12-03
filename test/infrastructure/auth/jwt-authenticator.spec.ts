import { JwtService } from '@nestjs/jwt';
import { AccessTokenIssuer } from '../../../src/application/auth/access-token-issuer.js';
import { Authenticator } from '../../../src/application/auth/authenticator.js';
import { ApplicationError } from '../../../src/application/common/application-error.js';
import { ErrorCode } from '../../../src/application/common/error-code.js';
import { AuthConfig } from '../../../src/config/auth.config.js';
import type { UserEntity } from '../../../src/infrastructure/persistence/entities/user.entity.js';
import { Factory } from '../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../support/persistence.js';

function base64url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

describe('JwtAuthenticator', () => {
  let persistence: Persistence;
  let authenticator: Authenticator;
  let issuer: AccessTokenIssuer;
  let sameSecret: JwtService;
  let user: UserEntity;

  beforeAll(async () => {
    persistence = await startPersistence();
    authenticator = persistence.module.get(Authenticator);
    issuer = persistence.module.get(AccessTokenIssuer);
    sameSecret = new JwtService({ secret: persistence.module.get(AuthConfig).jwtSecret });
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
    user = await new Factory(persistence.dataSource).user();
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  it('accepts an issued token and names its user', async () => {
    const actor = await authenticator.authenticate(issuer.issue(user.id).token);

    expect(actor).toEqual({ userId: user.id });
  });

  it('dates the expiry of an issued token by the configured lifetime', () => {
    const before = Date.now();

    const { expiresAt } = issuer.issue(user.id);

    const lifetimeMs = persistence.module.get(AuthConfig).tokenTtlSeconds * 1000;
    expect(expiresAt.getTime()).toBeGreaterThanOrEqual(before + lifetimeMs - 1000);
    expect(expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + lifetimeMs);
  });

  it.each([
    [
      'an expired token',
      () => sameSecret.sign({ sub: user.id, exp: Math.floor(Date.now() / 1000) - 1 }),
    ],
    [
      'a token signed with another secret',
      () => new JwtService({ secret: 'y'.repeat(32) }).sign({ sub: user.id }),
    ],
    [
      'a token signed with another algorithm',
      () => sameSecret.sign({ sub: user.id }, { algorithm: 'HS512' }),
    ],
    [
      'an unsigned token',
      () => `${base64url({ alg: 'none', typ: 'JWT' })}.${base64url({ sub: user.id })}.`,
    ],
  ])('refuses %s', async (_case, token) => {
    const failure = authenticator.authenticate(token());

    await expect(failure).rejects.toBeInstanceOf(ApplicationError);
    await expect(failure).rejects.toMatchObject({ code: ErrorCode.Unauthenticated });
  });
});
