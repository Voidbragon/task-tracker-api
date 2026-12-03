import { applyDecorators, HttpStatus, SerializeOptions, type Type } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { PageMeta } from './envelope.js';

export type EnvelopeKind = 'data' | 'page';

export const Envelope = Reflector.createDecorator<EnvelopeKind>();

interface SerializeDecoratorOptions {
  readonly description: string;
  readonly status?: HttpStatus;
  readonly isArray?: boolean;
}

export function Serialize(
  serializer: Type<unknown>,
  options: SerializeDecoratorOptions,
): MethodDecorator {
  const item = { $ref: getSchemaPath(serializer) };
  return applyDecorators(
    Envelope('data'),
    SerializeOptions({ type: serializer, excludeExtraneousValues: true }),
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

export function SerializePage(serializer: Type<unknown>, description: string): MethodDecorator {
  return applyDecorators(
    Envelope('page'),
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
