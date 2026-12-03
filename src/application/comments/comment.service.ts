import { Injectable } from '@nestjs/common';
import type { Actor } from '#application/common/actor.js';
import { ApplicationError } from '#application/common/application-error.js';
import { ErrorCode } from '#application/common/error-code.js';
import type { Page, PageRequest } from '#application/common/pagination.js';
import { ProjectAccess, type TaskAccess } from '#application/projects/project-access.js';
import { UserSummaries, type UserSummaryLookup } from '#application/users/user-summaries.js';
import type { Comment } from '#domain/comments/comment.js';
import { ProjectRole } from '#domain/projects/project-role.js';
import { AbstractCommentService } from './abstract-comment.service.js';
import type { CommentDto, CreateCommentData, UpdateCommentData } from './comment.dto.js';
import { CommentRepository } from './comment.repository.js';

interface CommentAccess extends TaskAccess {
  readonly comment: Comment;
}

@Injectable()
export class CommentService extends AbstractCommentService {
  constructor(
    private readonly comments: CommentRepository,
    private readonly access: ProjectAccess,
    private readonly summaries: UserSummaries,
  ) {
    super();
  }

  async list(actor: Actor, taskId: string, page: PageRequest): Promise<Page<CommentDto>> {
    await this.access.task(actor, taskId);
    const comments = await this.comments.findPageByTask(taskId, page);
    const users = await this.summaries.load(comments.items.map((comment) => comment.authorId));
    return { ...comments, items: comments.items.map((comment) => this.toDto(comment, users)) };
  }

  async create(actor: Actor, taskId: string, data: CreateCommentData): Promise<CommentDto> {
    await this.access.task(actor, taskId);
    const comment = await this.comments.create({ taskId, authorId: actor.userId, body: data.body });
    return this.single(comment);
  }

  async update(actor: Actor, commentId: string, data: UpdateCommentData): Promise<CommentDto> {
    const { comment } = await this.commentAccess(actor, commentId);
    if (comment.authorId !== actor.userId) {
      throw new ApplicationError(ErrorCode.Forbidden, 'Only the author may edit a comment');
    }
    const updated = await this.comments.updateBody(commentId, data.body);
    if (updated === null) {
      throw this.notFound();
    }
    return this.single(updated);
  }

  async delete(actor: Actor, commentId: string): Promise<void> {
    const { comment, membership } = await this.commentAccess(actor, commentId);
    if (comment.authorId !== actor.userId && membership.role !== ProjectRole.Owner) {
      throw new ApplicationError(
        ErrorCode.Forbidden,
        'Only the author or a project owner may delete a comment',
      );
    }
    await this.comments.delete(commentId);
  }

  private async commentAccess(actor: Actor, commentId: string): Promise<CommentAccess> {
    const comment = await this.comments.findById(commentId);
    if (comment === null) {
      throw this.notFound();
    }
    const taskAccess = await this.access.task(actor, comment.taskId, () => this.notFound());
    return { ...taskAccess, comment };
  }

  private notFound(): ApplicationError {
    return new ApplicationError(ErrorCode.CommentNotFound, 'The comment does not exist');
  }

  private async single(comment: Comment): Promise<CommentDto> {
    const users = await this.summaries.load([comment.authorId]);
    return this.toDto(comment, users);
  }

  private toDto(comment: Comment, users: UserSummaryLookup): CommentDto {
    return {
      id: comment.id,
      taskId: comment.taskId,
      body: comment.body,
      author: users.of(comment.authorId),
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    };
  }
}
