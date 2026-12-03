import {
  ClassSerializerInterceptor,
  Injectable,
  type CallHandler,
  type ClassSerializerContextOptions,
  type ExecutionContext,
  type PlainLiteralObject,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, type Observable } from 'rxjs';
import type { Page } from '#application/common/pagination.js';
import { PageMeta, PageResponse } from './envelope.js';
import { Paged } from './serialize.decorator.js';

@Injectable()
export class ResponseSerializerInterceptor extends ClassSerializerInterceptor {
  constructor(private readonly metadata: Reflector) {
    super(metadata);
  }

  override intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<unknown>> {
    const paged = this.metadata.get(Paged, context.getHandler());
    return super.intercept(context, paged ? { handle: () => this.enveloped(next) } : next);
  }

  override serialize(
    response: PlainLiteralObject | PlainLiteralObject[],
    options: ClassSerializerContextOptions,
  ): PlainLiteralObject | PlainLiteralObject[] {
    if (response instanceof PageResponse) {
      const items: PlainLiteralObject[] = response.data;
      return new PageResponse(
        items.map((item) => this.transformToPlain(item, options)),
        response.meta,
      );
    }
    return super.serialize(response, options);
  }

  private enveloped(
    next: CallHandler<Page<PlainLiteralObject>>,
  ): Observable<PageResponse<PlainLiteralObject>> {
    return next
      .handle()
      .pipe(
        map(
          (page) => new PageResponse(page.items, new PageMeta(page.page, page.perPage, page.total)),
        ),
      );
  }
}
