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
import { CommentService } from '../../application/comments/comment.service.js';
import type { Actor } from '../../application/common/actor.js';
import { ErrorCode } from '../../application/common/error-code.js';
import type { CommentDto } from '../../application/comments/comment.dto.js';
import { CurrentActor } from '../auth/current-actor.decorator.js';
import { Protected } from '../auth/protected.decorator.js';
import { ApiVersionHeader } from '../common/api-version.js';
import { DataResponse, PageResponse } from '../common/envelope.js';
import { ApiData, ApiErrors, ApiPage } from '../common/openapi.js';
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
  constructor(private readonly comments: CommentService) {}

  @Get('tasks/:taskId/comments')
  @ApiOperation({
    summary: 'List the comments of a task',
    description: 'Sorted by creation time, oldest first.',
  })
  @ApiPage(CommentSerializer, 'A page of comments')
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound)
  async listComments(
    @CurrentActor() actor: Actor,
    @Param() params: TaskCommentsParams,
    @Query() query: CommentListQuery,
  ): Promise<PageResponse<CommentDto>> {
    const page = await this.comments.list(actor, params.taskId, query);
    return PageResponse.from(page);
  }

  @Post('tasks/:taskId/comments')
  @ApiOperation({
    summary: 'Comment on a task',
    description: 'The current user is recorded as the author.',
  })
  @ApiData(CommentSerializer, { status: HttpStatus.CREATED, description: 'The created comment' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound)
  async createComment(
    @CurrentActor() actor: Actor,
    @Param() params: TaskCommentsParams,
    @Body() body: CreateCommentRequest,
  ): Promise<DataResponse<CommentDto>> {
    const comment = await this.comments.create(actor, params.taskId, body);
    return new DataResponse(comment);
  }

  @Patch('comments/:commentId')
  @ApiOperation({ summary: 'Edit a comment', description: 'Only the author may edit a comment.' })
  @ApiData(CommentSerializer, { description: 'The edited comment' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.Forbidden, ErrorCode.CommentNotFound)
  async updateComment(
    @CurrentActor() actor: Actor,
    @Param() params: CommentParams,
    @Body() body: UpdateCommentRequest,
  ): Promise<DataResponse<CommentDto>> {
    const comment = await this.comments.update(actor, params.commentId, body);
    return new DataResponse(comment);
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
