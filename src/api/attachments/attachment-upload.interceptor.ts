import { rm } from 'node:fs/promises';
import { Injectable, type CallHandler, type ExecutionContext } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { catchError, concatMap, type Observable } from 'rxjs';

@Injectable()
export class AttachmentUploadInterceptor extends FileInterceptor('file') {
  override async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<unknown>> {
    const handled = await super.intercept(context, next);
    const staged = context.switchToHttp().getRequest<Request>().file;
    if (staged === undefined) {
      return handled;
    }
    return handled.pipe(
      concatMap(async (body: unknown) => {
        await rm(staged.path, { force: true });
        return body;
      }),
      catchError(async (error: unknown) => {
        await rm(staged.path, { force: true });
        throw error;
      }),
    );
  }
}
