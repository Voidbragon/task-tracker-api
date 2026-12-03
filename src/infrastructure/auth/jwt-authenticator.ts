import { Injectable } from '@nestjs/common';
import { Authenticator } from '../../application/auth/authenticator.js';
import type { Actor } from '../../application/common/actor.js';
import { ApplicationError } from '../../application/common/application-error.js';
import { ErrorCode } from '../../application/common/error-code.js';
import { UserRepository } from '../../application/users/user.repository.js';
import { JwtCodec } from './jwt-codec.js';

@Injectable()
export class JwtAuthenticator extends Authenticator {
  constructor(
    private readonly codec: JwtCodec,
    private readonly users: UserRepository,
  ) {
    super();
  }

  async authenticate(accessToken: string): Promise<Actor> {
    const claims = this.codec.verify(accessToken);
    if (claims === null) {
      throw new ApplicationError(
        ErrorCode.Unauthenticated,
        'The access token is invalid or expired',
      );
    }
    const user = await this.users.findById(claims.sub);
    if (user === null) {
      throw new ApplicationError(ErrorCode.Unauthenticated, 'The account of the token is gone');
    }
    return { userId: user.id };
  }
}
