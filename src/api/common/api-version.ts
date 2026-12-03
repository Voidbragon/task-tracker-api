import { ApiHeader } from '@nestjs/swagger';

export const apiVersionHeader = 'X-API-Version';

export function ApiVersionHeader(): ClassDecorator & MethodDecorator {
  return ApiHeader({
    name: apiVersionHeader,
    required: true,
    description: 'Version of the API the request is written for',
    schema: { type: 'string', enum: ['1'], default: '1' },
  });
}
