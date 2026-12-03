import { applyDecorators, HttpStatus, SerializeOptions, type Type } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { PageMeta } from './envelope.js';

export const Paged = Reflector.createDecorator<boolean>();

interface SerializeDecoratorOptions {
  readonly description: string;
  readonly status?: HttpStatus;
  readonly isArray?: boolean;
}

export function Serialize(
  serializer: Type<unknown>,
  options: SerializeDecoratorOptions,
): MethodDecorator {
  return applyDecorators(
    SerializeOptions({ type: serializer, excludeExtraneousValues: true }),
    ApiResponse({
      status: options.status ?? HttpStatus.OK,
      description: options.description,
      type: serializer,
      isArray: options.isArray ?? false,
    }),
  );
}

export function SerializePage(serializer: Type<unknown>, description: string): MethodDecorator {
  return applyDecorators(
    Paged(true),
    SerializeOptions({ type: serializer, excludeExtraneousValues: true }),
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
