import { applyDecorators, HttpStatus, SerializeOptions, type Type } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { ErrorCode } from '../../application/common/error-code.js';
import { PageMeta } from './envelope.js';
import { errorCatalog } from './error-catalog.js';
import { ErrorBody, ErrorResponse, FieldError } from './error.response.js';

interface DataResponseOptions {
  readonly description: string;
  readonly status?: HttpStatus;
  readonly isArray?: boolean;
}

export function ApiData(serializer: Type<unknown>, options: DataResponseOptions): MethodDecorator {
  const item = { $ref: getSchemaPath(serializer) };
  return applyDecorators(
    SerializedAs(serializer),
    ApiExtraModels(serializer),
    ApiResponse({
      status: options.status ?? HttpStatus.OK,
      description: options.description,
      schema: {
        type: 'object',
        required: ['data'],
        properties: { data: options.isArray === true ? { type: 'array', items: item } : item },
      },
    }),
  );
}

export function ApiPage(serializer: Type<unknown>, description: string): MethodDecorator {
  return applyDecorators(
    SerializedAs(serializer),
    ApiExtraModels(serializer, PageMeta),
    ApiResponse({
      status: HttpStatus.OK,
      description,
      schema: {
        type: 'object',
        required: ['data', 'meta'],
        properties: {
          data: { type: 'array', items: { $ref: getSchemaPath(serializer) } },
          meta: { $ref: getSchemaPath(PageMeta) },
        },
      },
    }),
  );
}

function SerializedAs(serializer: Type<unknown>): MethodDecorator {
  return SerializeOptions({ type: serializer, excludeExtraneousValues: true });
}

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
