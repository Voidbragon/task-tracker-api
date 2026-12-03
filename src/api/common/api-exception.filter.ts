import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { ApplicationError } from '../../application/common/application-error.js';
import { ErrorCode } from '../../application/common/error-code.js';
import { errorCatalog } from './error-catalog.js';
import { ErrorBody, ErrorResponse } from './error.response.js';
import { RequestValidationException } from './request-validation.js';

interface ResolvedError {
  readonly status: number;
  readonly error: ErrorBody;
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);
  private readonly serverErrorFloor: number = HttpStatus.INTERNAL_SERVER_ERROR;
  private readonly loggedCodes: ReadonlySet<ErrorCode> = new Set([
    ErrorCode.InternalError,
    ErrorCode.ServiceUnavailable,
  ]);
  private readonly httpStatusCodes: ReadonlyMap<number, ErrorCode> = new Map<number, ErrorCode>([
    [HttpStatus.UNAUTHORIZED, ErrorCode.Unauthenticated],
    [HttpStatus.FORBIDDEN, ErrorCode.Forbidden],
    [HttpStatus.NOT_FOUND, ErrorCode.RouteNotFound],
    [HttpStatus.PAYLOAD_TOO_LARGE, ErrorCode.FileTooLarge],
  ]);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const resolved = this.resolve(exception);
    if (this.loggedCodes.has(resolved.error.code)) {
      this.logger.error(exception);
    }
    const response: unknown = host.switchToHttp().getResponse();
    this.httpAdapterHost.httpAdapter.reply(
      response,
      new ErrorResponse(resolved.error),
      resolved.status,
    );
  }

  private resolve(exception: unknown): ResolvedError {
    if (exception instanceof ApplicationError) {
      return {
        status: errorCatalog[exception.code].status,
        error: new ErrorBody(exception.code, exception.message),
      };
    }
    if (exception instanceof RequestValidationException) {
      return {
        status: exception.getStatus(),
        error: new ErrorBody(ErrorCode.ValidationFailed, exception.message, exception.fieldErrors),
      };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      return {
        status,
        error: new ErrorBody(this.codeForHttpStatus(status), exception.message),
      };
    }
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      error: new ErrorBody(ErrorCode.InternalError, 'Internal server error'),
    };
  }

  private codeForHttpStatus(status: number): ErrorCode {
    const fallback =
      status >= this.serverErrorFloor ? ErrorCode.InternalError : ErrorCode.BadRequest;
    return this.httpStatusCodes.get(status) ?? fallback;
  }
}
