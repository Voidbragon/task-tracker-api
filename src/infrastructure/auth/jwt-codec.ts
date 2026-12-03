import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { AuthConfig } from '../../config/auth.config.js';

export interface JwtClaims {
  readonly sub: string;
  readonly iat: number;
  readonly exp: number;
}

@Injectable()
export class JwtCodec {
  private readonly header = { alg: 'HS256', typ: 'JWT' };

  constructor(private readonly config: AuthConfig) {}

  sign(subject: string, now: Date = new Date()): { token: string; claims: JwtClaims } {
    const issuedAt = Math.floor(now.getTime() / 1000);
    const claims: JwtClaims = {
      sub: subject,
      iat: issuedAt,
      exp: issuedAt + this.config.tokenTtlSeconds,
    };
    const unsigned = `${this.encode(this.header)}.${this.encode(claims)}`;
    return { token: `${unsigned}.${this.signature(unsigned)}`, claims };
  }

  verify(token: string, now: Date = new Date()): JwtClaims | null {
    const [header, payload, signature, ...rest] = token.split('.');
    if (header === undefined || payload === undefined || signature === undefined || rest.length) {
      return null;
    }
    const expected = Buffer.from(this.signature(`${header}.${payload}`));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
      return null;
    }
    const decodedHeader = this.decode(header);
    const claims = this.decode(payload);
    const algorithm =
      typeof decodedHeader === 'object' && decodedHeader !== null && 'alg' in decodedHeader
        ? decodedHeader.alg
        : null;
    if (algorithm !== this.header.alg || !this.isClaims(claims)) {
      return null;
    }
    return claims.exp > now.getTime() / 1000 ? claims : null;
  }

  private signature(unsigned: string): string {
    return createHmac('sha256', this.config.jwtSecret).update(unsigned).digest('base64url');
  }

  private encode(value: object): string {
    return Buffer.from(JSON.stringify(value)).toString('base64url');
  }

  private decode(part: string): unknown {
    try {
      const value: unknown = JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
      return value;
    } catch {
      return null;
    }
  }

  private isClaims(value: unknown): value is JwtClaims {
    return (
      typeof value === 'object' &&
      value !== null &&
      'sub' in value &&
      typeof value.sub === 'string' &&
      'iat' in value &&
      typeof value.iat === 'number' &&
      'exp' in value &&
      typeof value.exp === 'number'
    );
  }
}
