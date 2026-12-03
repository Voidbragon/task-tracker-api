import { Injectable } from '@nestjs/common';
import { ApplicationError } from '#application/common/application-error.js';
import { ErrorCode } from '#application/common/error-code.js';
import { UserRepository } from '#application/users/user.repository.js';
import { AbstractAuthService } from './abstract-auth.service.js';
import { AccessTokenIssuer } from './access-token-issuer.js';
import type { AccessTokenDto, DemoLoginData } from './auth.dto.js';
import { DemoLoginPolicy } from './demo-login-policy.js';

@Injectable()
export class AuthService extends AbstractAuthService {
  constructor(
    private readonly policy: DemoLoginPolicy,
    private readonly users: UserRepository,
    private readonly tokens: AccessTokenIssuer,
  ) {
    super();
  }

  async demoLogin(data: DemoLoginData): Promise<AccessTokenDto> {
    if (!this.policy.isEnabled()) {
      throw new ApplicationError(ErrorCode.Forbidden, 'Demo login is turned off');
    }
    const user = await this.users.findByEmail(data.email);
    if (user === null) {
      throw new ApplicationError(ErrorCode.UserNotFound, 'No user has this email');
    }
    const issued = this.tokens.issue(user.id);
    return { accessToken: issued.token, tokenType: 'Bearer', expiresAt: issued.expiresAt };
  }
}
