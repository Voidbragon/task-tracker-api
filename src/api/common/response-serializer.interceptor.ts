import {
  ClassSerializerInterceptor,
  Injectable,
  type ClassSerializerContextOptions,
  type PlainLiteralObject,
} from '@nestjs/common';
import { DataResponse, PageResponse } from './envelope.js';

@Injectable()
export class ResponseSerializerInterceptor extends ClassSerializerInterceptor {
  override serialize(
    response: PlainLiteralObject | PlainLiteralObject[],
    options: ClassSerializerContextOptions,
  ): PlainLiteralObject | PlainLiteralObject[] {
    if (response instanceof DataResponse) {
      return new DataResponse(super.serialize(response.data, options));
    }
    if (response instanceof PageResponse) {
      const items: PlainLiteralObject[] = response.data;
      return new PageResponse(
        items.map((item) => this.transformToPlain(item, options)),
        response.meta,
      );
    }
    return super.serialize(response, options);
  }
}
