import type { TaskStatus } from '#domain/tasks/task-status.js';
import type { Task } from '#domain/tasks/task.js';
import type { Page, PageRequest } from '#application/common/pagination.js';

export interface TaskSearch {
  readonly projectId: string;
  readonly status?: TaskStatus;
  readonly assigneeId?: string;
  readonly dueBefore?: string;
}

export interface NewTask {
  readonly projectId: string;
  readonly title: string;
  readonly description: string | null;
  readonly status: TaskStatus;
  readonly assigneeId: string | null;
  readonly createdById: string | null;
  readonly dueDate: string | null;
}

export interface TaskChanges {
  readonly title?: string;
  readonly description?: string | null;
  readonly status?: TaskStatus;
  readonly assigneeId?: string | null;
  readonly dueDate?: string | null;
}

export abstract class TaskRepository {
  abstract findById(id: string): Promise<Task | null>;
  abstract findPage(search: TaskSearch, page: PageRequest): Promise<Page<Task>>;
  abstract create(task: NewTask): Promise<Task>;
  abstract update(id: string, changes: TaskChanges): Promise<Task | null>;
  abstract delete(id: string): Promise<boolean>;
}
