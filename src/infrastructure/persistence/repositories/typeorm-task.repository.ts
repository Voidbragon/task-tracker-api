import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import { LessThan, type FindOptionsWhere, type Repository } from 'typeorm';
import { pageOffset, toPage, type Page, type PageRequest } from '#application/common/pagination.js';
import {
  TaskRepository,
  type NewTask,
  type TaskChanges,
  type TaskSearch,
} from '#application/tasks/task.repository.js';
import type { Task } from '#domain/tasks/task.js';
import { TaskEntity } from '#infrastructure/persistence/entities/task.entity.js';
import { hasChanges } from '#infrastructure/persistence/has-changes.js';

@Injectable()
export class TypeOrmTaskRepository extends TaskRepository {
  constructor(private readonly transactions: TransactionHost<TransactionalAdapterTypeOrm>) {
    super();
  }

  private get tasks(): Repository<TaskEntity> {
    return this.transactions.tx.getRepository(TaskEntity);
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
    return this.tasks.save(task);
  }

  async update(id: string, changes: TaskChanges): Promise<Task | null> {
    if (hasChanges(changes)) {
      await this.tasks.update({ id }, changes);
    }
    const task = await this.tasks.findOneBy({ id });
    return task;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.tasks.delete({ id });
    return result.affected === 1;
  }
}
