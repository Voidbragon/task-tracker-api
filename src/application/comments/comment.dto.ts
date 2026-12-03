import type { UserSummaryDto } from '#application/users/user.dto.js';

export interface CommentDto {
  readonly id: string;
  readonly taskId: string;
  readonly body: string;
  readonly author: UserSummaryDto | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateCommentData {
  readonly body: string;
}

export interface UpdateCommentData {
  readonly body: string;
}
