import type { Comment } from '#domain/comments/comment.js';
import type { Page, PageRequest } from '#application/common/pagination.js';

export interface NewComment {
  readonly taskId: string;
  readonly authorId: string | null;
  readonly body: string;
}

export abstract class CommentRepository {
  abstract findById(id: string): Promise<Comment | null>;
  abstract findPageByTask(taskId: string, page: PageRequest): Promise<Page<Comment>>;
  abstract create(comment: NewComment): Promise<Comment>;
  abstract updateBody(id: string, body: string): Promise<Comment | null>;
  abstract delete(id: string): Promise<boolean>;
}
