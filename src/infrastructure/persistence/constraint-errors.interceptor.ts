import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { catchError, throwError, type Observable } from 'rxjs';
import { QueryFailedError } from 'typeorm';
import { ApplicationError } from '../../application/common/application-error.js';
import { ErrorCode } from '../../application/common/error-code.js';

@Injectable()
export class ConstraintErrorsInterceptor implements NestInterceptor {
  private readonly errors: ReadonlyMap<string, () => ApplicationError> = new Map([
    [
      'projects_key_unique',
      () => new ApplicationError(ErrorCode.ProjectKeyTaken, 'The project key is already in use'),
    ],
    [
      'project_members_pkey',
      () =>
        new ApplicationError(
          ErrorCode.ProjectMemberExists,
          'The user is already a member of the project',
        ),
    ],
    [
      'project_members_project_id_foreign',
      () => new ApplicationError(ErrorCode.ProjectNotFound, 'The project does not exist'),
    ],
    [
      'project_members_user_id_foreign',
      () => new ApplicationError(ErrorCode.UserNotFound, 'The user does not exist'),
    ],
    [
      'tasks_project_id_foreign',
      () => new ApplicationError(ErrorCode.ProjectNotFound, 'The project does not exist'),
    ],
    [
      'tasks_project_id_assignee_id_foreign',
      () =>
        new ApplicationError(
          ErrorCode.AssigneeNotProjectMember,
          'The assignee is not a member of the project',
        ),
    ],
    [
      'task_attachments_task_id_foreign',
      () => new ApplicationError(ErrorCode.TaskNotFound, 'The task does not exist'),
    ],
    [
      'attachment_versions_attachment_id_foreign',
      () => new ApplicationError(ErrorCode.AttachmentNotFound, 'The attachment does not exist'),
    ],
    [
      'comments_task_id_foreign',
      () => new ApplicationError(ErrorCode.TaskNotFound, 'The task does not exist'),
    ],
  ]);

  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next
      .handle()
      .pipe(catchError((error: unknown) => throwError(() => this.translate(error))));
  }

  private translate(error: unknown): unknown {
    if (!(error instanceof QueryFailedError)) {
      return error;
    }
    const driverError: { constraint?: string } = error.driverError;
    const toApplicationError = this.errors.get(driverError.constraint ?? '');
    return toApplicationError === undefined ? error : toApplicationError();
  }
}
