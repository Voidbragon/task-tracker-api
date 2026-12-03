import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ErrorCode } from '../../application/common/error-code.js';
import { ApiErrors } from '../common/openapi.js';
import { BearerAuthGuard } from './bearer-auth.guard.js';

export function Protected(): ClassDecorator & MethodDecorator {
  return applyDecorators(
    UseGuards(BearerAuthGuard),
    ApiBearerAuth(),
    ApiErrors(ErrorCode.Unauthenticated),
  );
}
