import type { Actor } from '#application/common/actor.js';
import type { Page, PageRequest } from '#application/common/pagination.js';
import type { CommentDto, CreateCommentData, UpdateCommentData } from './comment.dto.js';

export abstract class AbstractCommentService {
  abstract list(actor: Actor, taskId: string, page: PageRequest): Promise<Page<CommentDto>>;
  abstract create(actor: Actor, taskId: string, data: CreateCommentData): Promise<CommentDto>;
  abstract update(actor: Actor, commentId: string, data: UpdateCommentData): Promise<CommentDto>;
  abstract delete(actor: Actor, commentId: string): Promise<void>;
}
