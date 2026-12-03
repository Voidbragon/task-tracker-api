import { AuthConfig } from '../../../src/config/auth.config.js';
import { JwtCodec } from '../../../src/infrastructure/auth/jwt-codec.js';

function base64url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

describe('JwtCodec', () => {
  const secret = 'x'.repeat(32);
  const codec = new JwtCodec(new AuthConfig(secret, 3600, false));
  const issuedAt = new Date('2026-12-03T10:00:00Z');
  const userId = '019b0000-0000-7000-8000-000000000001';

  it('accepts its own token until the last second of its lifetime', () => {
    const { token } = codec.sign(userId, issuedAt);

    const claims = codec.verify(token, new Date('2026-12-03T10:59:59Z'));

    expect(claims?.sub).toBe(userId);
  });

  it('refuses its own token once the lifetime is over', () => {
    const { token } = codec.sign(userId, issuedAt);

    const claims = codec.verify(token, new Date('2026-12-03T11:00:00Z'));

    expect(claims).toBeNull();
  });

  it('refuses a token whose payload was changed after signing', () => {
    const [header, , signature] = codec.sign(userId, issuedAt).token.split('.');
    const forged = base64url({ sub: 'someone-else', iat: 0, exp: 9_999_999_999 });

    const claims = codec.verify(`${header}.${forged}.${signature}`, issuedAt);

    expect(claims).toBeNull();
  });

  it('refuses a token signed with another secret', () => {
    const other = new JwtCodec(new AuthConfig('y'.repeat(32), 3600, false));
    const { token } = other.sign(userId, issuedAt);

    const claims = codec.verify(token, issuedAt);

    expect(claims).toBeNull();
  });

  it('refuses an unsigned token', () => {
    const unsigned = `${base64url({ alg: 'none', typ: 'JWT' })}.${base64url({ sub: userId, iat: 0, exp: 9_999_999_999 })}.`;

    const claims = codec.verify(unsigned, issuedAt);

    expect(claims).toBeNull();
  });
});
