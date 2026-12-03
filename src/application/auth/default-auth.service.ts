import { Injectable } from '@nestjs/common';
import { ApplicationError } from '../common/application-error.js';
import { ErrorCode } from '../common/error-code.js';
import { UserRepository } from '../users/user.repository.js';
import { AccessTokenIssuer } from './access-token-issuer.js';
import { DemoLoginPolicy } from './demo-login-policy.js';
import type { AccessTokenDto, DemoLoginData } from './auth.dto.js';
import { AuthService } from './auth.service.js';

@Injectable()
export class DefaultAuthService extends AuthService {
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
