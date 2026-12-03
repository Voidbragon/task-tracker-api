import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { ApplicationError } from '../../../application/common/application-error.js';
import { ErrorCode } from '../../../application/common/error-code.js';
import {
  pageOffset,
  toPage,
  type Page,
  type PageRequest,
} from '../../../application/common/pagination.js';
import {
  TaskCommentRepository,
  type NewTaskComment,
} from '../../../application/comments/task-comment.repository.js';
import type { TaskComment } from '../../../domain/comments/task-comment.js';
import { withConstraintErrors, type ConstraintErrors } from '../constraint-errors.js';
import { TaskCommentEntity } from '../entities/task-comment.entity.js';
import { TypeOrmUnitOfWork } from '../typeorm-unit-of-work.js';

@Injectable()
export class TypeOrmTaskCommentRepository extends TaskCommentRepository {
  private readonly constraintErrors: ConstraintErrors = new Map([
    [
      'task_comments_task_id_foreign',
      () => new ApplicationError(ErrorCode.TaskNotFound, 'The task does not exist'),
    ],
  ]);

  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {
    super();
  }

  private get comments(): Repository<TaskCommentEntity> {
    return this.unitOfWork.manager.getRepository(TaskCommentEntity);
  }

  findById(id: string): Promise<TaskComment | null> {
    return this.comments.findOneBy({ id });
  }

  async findPageByTask(taskId: string, page: PageRequest): Promise<Page<TaskComment>> {
    const [items, total] = await this.comments.findAndCount({
      where: { taskId },
      order: { createdAt: 'ASC', id: 'ASC' },
      skip: pageOffset(page),
      take: page.perPage,
    });
    return toPage(items, total, page);
  }

  create(comment: NewTaskComment): Promise<TaskComment> {
    return withConstraintErrors(this.constraintErrors, () =>
      this.comments.save(this.comments.create(comment)),
    );
  }

  async updateBody(id: string, body: string): Promise<TaskComment | null> {
    await this.comments.update({ id }, { body });
    const comment = await this.comments.findOneBy({ id });
    return comment;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.comments.delete({ id });
    return result.affected === 1;
  }
}
