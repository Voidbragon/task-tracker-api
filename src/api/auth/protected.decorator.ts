import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ApiErrors } from '#api/common/openapi.js';
import { ErrorCode } from '#application/common/error-code.js';
import { BearerAuthGuard } from './bearer-auth.guard.js';

export function Protected(): ClassDecorator & MethodDecorator {
  return applyDecorators(
    UseGuards(BearerAuthGuard),
    ApiBearerAuth(),
    ApiErrors(ErrorCode.Unauthenticated),
  );
}
