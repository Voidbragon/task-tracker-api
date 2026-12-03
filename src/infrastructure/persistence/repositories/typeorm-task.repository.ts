import { Injectable } from '@nestjs/common';
import { LessThan, type FindOptionsWhere, type Repository } from 'typeorm';
import { ApplicationError } from '../../../application/common/application-error.js';
import { ErrorCode } from '../../../application/common/error-code.js';
import {
  pageOffset,
  toPage,
  type Page,
  type PageRequest,
} from '../../../application/common/pagination.js';
import {
  TaskRepository,
  type NewTask,
  type TaskChanges,
  type TaskSearch,
} from '../../../application/tasks/task.repository.js';
import type { Task } from '../../../domain/tasks/task.js';
import { withConstraintErrors, type ConstraintErrors } from '../constraint-errors.js';
import { hasChanges } from '../has-changes.js';
import { TaskEntity } from '../entities/task.entity.js';
import { TypeOrmUnitOfWork } from '../typeorm-unit-of-work.js';

@Injectable()
export class TypeOrmTaskRepository extends TaskRepository {
  private readonly constraintErrors: ConstraintErrors = new Map([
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
  ]);

  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {
    super();
  }

  private get tasks(): Repository<TaskEntity> {
    return this.unitOfWork.manager.getRepository(TaskEntity);
  }

  findById(id: string): Promise<Task | null> {
    return this.tasks.findOneBy({ id });
  }

  async findPage(search: TaskSearch, page: PageRequest): Promise<Page<Task>> {
    const where: FindOptionsWhere<TaskEntity> = { projectId: search.projectId };
    if (search.status !== undefined) {
      where.status = search.status;
    }
    if (search.assigneeId !== undefined) {
      where.assigneeId = search.assigneeId;
    }
    if (search.dueBefore !== undefined) {
      where.dueDate = LessThan(search.dueBefore);
    }
    const [items, total] = await this.tasks.findAndCount({
      where,
      order: { dueDate: { direction: 'ASC', nulls: 'LAST' }, id: 'ASC' },
      skip: pageOffset(page),
      take: page.perPage,
    });
    return toPage(items, total, page);
  }

  create(task: NewTask): Promise<Task> {
    return withConstraintErrors(this.constraintErrors, () =>
      this.tasks.save(this.tasks.create(task)),
    );
  }

  update(id: string, changes: TaskChanges): Promise<Task | null> {
    return withConstraintErrors(this.constraintErrors, async () => {
      if (hasChanges(changes)) {
        await this.tasks.update({ id }, changes);
      }
      const task = await this.tasks.findOneBy({ id });
      return task;
    });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.tasks.delete({ id });
    return result.affected === 1;
  }
}
