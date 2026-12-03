import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { ErrorCode } from '../../application/common/error-code.js';
import { errorCatalog } from './error-catalog.js';
import { ErrorBody, ErrorResponse, FieldError } from './error.response.js';

export function ApiErrors(...codes: ErrorCode[]): MethodDecorator & ClassDecorator {
  const codesByStatus = new Map<HttpStatus, ErrorCode[]>();
  for (const code of codes) {
    const status = errorCatalog[code].status;
    codesByStatus.set(status, [...(codesByStatus.get(status) ?? []), code]);
  }
  const responses = [...codesByStatus].map(([status, statusCodes]) =>
    ApiResponse({
      status,
      description: statusCodes
        .map((code) => `\`${code}\`: ${errorCatalog[code].description}`)
        .join('\n\n'),
      content: {
        'application/json': {
          schema: { $ref: getSchemaPath(ErrorResponse) },
          examples: Object.fromEntries(statusCodes.map((code) => [code, errorExample(code)])),
        },
      },
    }),
  );
  return applyDecorators(ApiExtraModels(ErrorResponse), ...responses);
}

function errorExample(code: ErrorCode): { value: ErrorResponse } {
  const details =
    code === ErrorCode.ValidationFailed
      ? [new FieldError('title', ['title should not be empty'])]
      : undefined;
  return {
    value: new ErrorResponse(new ErrorBody(code, errorCatalog[code].description, details)),
  };
}
