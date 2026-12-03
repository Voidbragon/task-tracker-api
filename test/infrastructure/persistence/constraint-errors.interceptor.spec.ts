import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host.js';
import { firstValueFrom, throwError } from 'rxjs';
import { QueryFailedError } from 'typeorm';
import { ApplicationError } from '../../../src/application/common/application-error.js';
import { ErrorCode } from '../../../src/application/common/error-code.js';
import { ConstraintErrorsInterceptor } from '../../../src/infrastructure/persistence/constraint-errors.interceptor.js';

function violation(constraint: string): QueryFailedError {
  return new QueryFailedError('INSERT', [], Object.assign(new Error('violation'), { constraint }));
}

describe('ConstraintErrorsInterceptor', () => {
  const interceptor = new ConstraintErrorsInterceptor();

  function failWith(error: Error): Promise<unknown> {
    const handled = interceptor.intercept(new ExecutionContextHost([]), {
      handle: () => throwError(() => error),
    });
    return firstValueFrom(handled);
  }

  it.each([
    ['projects_key_unique', ErrorCode.ProjectKeyTaken],
    ['project_members_pkey', ErrorCode.ProjectMemberExists],
    ['tasks_project_id_assignee_id_foreign', ErrorCode.AssigneeNotProjectMember],
    ['comments_task_id_foreign', ErrorCode.TaskNotFound],
    ['attachment_versions_attachment_id_foreign', ErrorCode.AttachmentNotFound],
  ])('turns a violation of %s into %s', async (constraint, code) => {
    const failure = failWith(violation(constraint));

    await expect(failure).rejects.toBeInstanceOf(ApplicationError);
    await expect(failure).rejects.toMatchObject({ code });
  });

  it('passes a violation of an unmapped constraint through unchanged', async () => {
    const error = violation('users_email_unique');

    await expect(failWith(error)).rejects.toBe(error);
  });

  it('passes an error that is not a query failure through unchanged', async () => {
    const error = new Error('disk full');

    await expect(failWith(error)).rejects.toBe(error);
  });
});
