import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Actor } from '../../application/common/actor.js';
import type { AuthenticatedRequest } from './authenticated-request.js';

export const CurrentActor = createParamDecorator((_: unknown, context: ExecutionContext): Actor => {
  const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
  return request.actor;
});
