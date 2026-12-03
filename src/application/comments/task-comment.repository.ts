import type { TaskComment } from '../../domain/comments/task-comment.js';
import type { Page, PageRequest } from '../common/pagination.js';

export interface NewTaskComment {
  readonly taskId: string;
  readonly authorId: string | null;
  readonly body: string;
}

export abstract class TaskCommentRepository {
  abstract findById(id: string): Promise<TaskComment | null>;
  abstract findPageByTask(taskId: string, page: PageRequest): Promise<Page<TaskComment>>;
  abstract create(comment: NewTaskComment): Promise<TaskComment>;
  abstract updateBody(id: string, body: string): Promise<TaskComment | null>;
  abstract delete(id: string): Promise<boolean>;
}
