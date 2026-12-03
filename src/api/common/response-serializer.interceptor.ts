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
import type { Page } from '../../application/common/pagination.js';
import { DataResponse, PageMeta, PageResponse } from './envelope.js';
import { Envelope, type EnvelopeKind } from './serialize.decorator.js';

@Injectable()
export class ResponseSerializerInterceptor extends ClassSerializerInterceptor {
  constructor(private readonly metadata: Reflector) {
    super(metadata);
  }

  override intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<unknown>> {
    const kind = this.metadata.get(Envelope, context.getHandler());
    return super.intercept(context, { handle: () => this.envelop(kind, next) });
  }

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

  private envelop(kind: EnvelopeKind | undefined, next: CallHandler): Observable<unknown> {
    switch (kind) {
      case 'data':
        return next.handle().pipe(map((data: unknown) => new DataResponse(data)));
      case 'page':
        return this.paged(next);
      default:
        return next.handle();
    }
  }

  private paged(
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
