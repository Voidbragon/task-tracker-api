import { Injectable } from '@nestjs/common';
import { AccessTokenIssuer, type AccessToken } from '../../application/auth/access-token-issuer.js';
import { JwtCodec } from './jwt-codec.js';

@Injectable()
export class JwtAccessTokenIssuer extends AccessTokenIssuer {
  constructor(private readonly codec: JwtCodec) {
    super();
  }

  issue(userId: string): AccessToken {
    const signed = this.codec.sign(userId);
    return { token: signed.token, expiresAt: new Date(signed.claims.exp * 1000) };
  }
}
