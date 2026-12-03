import { ApiProperty } from '@nestjs/swagger';
import type { Page } from '../../application/common/pagination.js';

export class PageMeta {
  @ApiProperty({ type: 'integer', example: 1, description: 'Current page, starting at 1' })
  readonly page: number;

  @ApiProperty({ type: 'integer', example: 20, description: 'Page size used for this response' })
  readonly perPage: number;

  @ApiProperty({ type: 'integer', example: 57, description: 'Number of items across all pages' })
  readonly total: number;

  constructor(page: number, perPage: number, total: number) {
    this.page = page;
    this.perPage = perPage;
    this.total = total;
  }
}

export class DataResponse<T> {
  constructor(readonly data: T) {}
}

export class PageResponse<T> {
  constructor(
    readonly data: T[],
    readonly meta: PageMeta,
  ) {}

  static from<T>(page: Page<T>): PageResponse<T> {
    return new PageResponse(page.items, new PageMeta(page.page, page.perPage, page.total));
  }
}
