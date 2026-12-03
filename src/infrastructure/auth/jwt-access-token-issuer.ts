import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AccessTokenIssuer, type AccessToken } from '../../application/auth/access-token-issuer.js';

@Injectable()
export class JwtAccessTokenIssuer extends AccessTokenIssuer {
  private readonly millisecondsPerSecond = 1000;

  constructor(private readonly jwt: JwtService) {
    super();
  }

  issue(userId: string): AccessToken {
    const token = this.jwt.sign({ sub: userId });
    const { exp } = this.jwt.decode<{ exp: number }>(token);
    return { token, expiresAt: new Date(exp * this.millisecondsPerSecond) };
  }
}
