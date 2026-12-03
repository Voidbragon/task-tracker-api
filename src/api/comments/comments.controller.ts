import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiNoContentResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AbstractCommentService } from '../../application/comments/abstract-comment.service.js';
import type { CommentDto } from '../../application/comments/comment.dto.js';
import type { Actor } from '../../application/common/actor.js';
import { ErrorCode } from '../../application/common/error-code.js';
import type { Page } from '../../application/common/pagination.js';
import { CurrentActor } from '../auth/current-actor.decorator.js';
import { Protected } from '../auth/protected.decorator.js';
import { ApiVersionHeader } from '../common/api-version.js';
import { ApiErrors } from '../common/openapi.js';
import { Serialize, SerializePage } from '../common/serialize.decorator.js';
import {
  CommentListQuery,
  CommentParams,
  CreateCommentRequest,
  TaskCommentsParams,
  UpdateCommentRequest,
} from './comment.requests.js';
import { CommentSerializer } from './comment.serializer.js';

@ApiTags('Comments')
@Protected()
@ApiVersionHeader()
@Controller()
export class CommentsController {
  constructor(private readonly comments: AbstractCommentService) {}

  @Get('tasks/:taskId/comments')
  @ApiOperation({
    summary: 'List the comments of a task',
    description: 'Sorted by creation time, oldest first.',
  })
  @SerializePage(CommentSerializer, 'A page of comments')
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound)
  async listComments(
    @CurrentActor() actor: Actor,
    @Param() params: TaskCommentsParams,
    @Query() query: CommentListQuery,
  ): Promise<Page<CommentDto>> {
    return this.comments.list(actor, params.taskId, query);
  }

  @Post('tasks/:taskId/comments')
  @ApiOperation({
    summary: 'Comment on a task',
    description: 'The current user is recorded as the author.',
  })
  @Serialize(CommentSerializer, { status: HttpStatus.CREATED, description: 'The created comment' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound)
  async createComment(
    @CurrentActor() actor: Actor,
    @Param() params: TaskCommentsParams,
    @Body() body: CreateCommentRequest,
  ): Promise<CommentDto> {
    return this.comments.create(actor, params.taskId, body);
  }

  @Patch('comments/:commentId')
  @ApiOperation({ summary: 'Edit a comment', description: 'Only the author may edit a comment.' })
  @Serialize(CommentSerializer, { description: 'The edited comment' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.Forbidden, ErrorCode.CommentNotFound)
  async updateComment(
    @CurrentActor() actor: Actor,
    @Param() params: CommentParams,
    @Body() body: UpdateCommentRequest,
  ): Promise<CommentDto> {
    return this.comments.update(actor, params.commentId, body);
  }

  @Delete('comments/:commentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a comment',
    description: 'Allowed for the author and for project owners.',
  })
  @ApiNoContentResponse({ description: 'The comment is deleted' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.Forbidden, ErrorCode.CommentNotFound)
  async deleteComment(@CurrentActor() actor: Actor, @Param() params: CommentParams): Promise<void> {
    await this.comments.delete(actor, params.commentId);
  }
}
