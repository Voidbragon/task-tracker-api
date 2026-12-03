import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Authenticator } from '../../application/auth/authenticator.js';
import { ApplicationError } from '../../application/common/application-error.js';
import { ErrorCode } from '../../application/common/error-code.js';
import type { AuthenticatedRequest } from './authenticated-request.js';

@Injectable()
export class BearerAuthGuard implements CanActivate {
  private readonly scheme = 'bearer';

  constructor(private readonly authenticator: Authenticator) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [scheme, accessToken] = (request.headers.authorization ?? '').split(' ');
    if (scheme?.toLowerCase() !== this.scheme || accessToken === undefined || accessToken === '') {
      throw new ApplicationError(
        ErrorCode.Unauthenticated,
        'Send the access token in the "Authorization: Bearer <token>" header',
      );
    }
    const actor = await this.authenticator.authenticate(accessToken);
    request.actor = actor;
    return true;
  }
}
