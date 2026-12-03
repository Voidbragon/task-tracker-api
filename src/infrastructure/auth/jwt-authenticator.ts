import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Authenticator } from '../../application/auth/authenticator.js';
import type { Actor } from '../../application/common/actor.js';
import { ApplicationError } from '../../application/common/application-error.js';
import { ErrorCode } from '../../application/common/error-code.js';
import { UserRepository } from '../../application/users/user.repository.js';

@Injectable()
export class JwtAuthenticator extends Authenticator {
  constructor(
    private readonly jwt: JwtService,
    private readonly users: UserRepository,
  ) {
    super();
  }

  async authenticate(accessToken: string): Promise<Actor> {
    const subject = await this.subjectOf(accessToken);
    const user = await this.users.findById(subject);
    if (user === null) {
      throw new ApplicationError(ErrorCode.Unauthenticated, 'The account of the token is gone');
    }
    return { userId: user.id };
  }

  private async subjectOf(accessToken: string): Promise<string> {
    try {
      const claims = await this.jwt.verifyAsync<{ sub: string }>(accessToken);
      return claims.sub;
    } catch (error) {
      throw new ApplicationError(
        ErrorCode.Unauthenticated,
        'The access token is invalid or expired',
        { cause: error },
      );
    }
  }
}
