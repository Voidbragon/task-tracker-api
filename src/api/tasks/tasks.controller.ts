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
import { CurrentActor } from '#api/auth/current-actor.decorator.js';
import { Protected } from '#api/auth/protected.decorator.js';
import { ApiVersionHeader } from '#api/common/api-version.js';
import { ApiErrors } from '#api/common/openapi.js';
import { Serialize, SerializePage } from '#api/common/serialize.decorator.js';
import type { Actor } from '#application/common/actor.js';
import { ErrorCode } from '#application/common/error-code.js';
import type { Page } from '#application/common/pagination.js';
import { AbstractTaskService } from '#application/tasks/abstract-task.service.js';
import type { TaskDto } from '#application/tasks/task.dto.js';
import {
  CreateTaskRequest,
  ProjectTasksParams,
  TaskListQuery,
  TaskParams,
  UpdateTaskRequest,
} from './task.requests.js';
import { TaskSerializer } from './task.serializer.js';

@ApiTags('Tasks')
@Protected()
@ApiVersionHeader()
@Controller()
export class TasksController {
  constructor(private readonly tasks: AbstractTaskService) {}

  @Get('projects/:projectId/tasks')
  @ApiOperation({
    summary: 'List the tasks of a project',
    description: [
      'Sorted by deadline, earliest first; tasks without a deadline come last.',
      'Filters combine with AND.',
    ].join(' '),
  })
  @SerializePage(TaskSerializer, 'A page of tasks')
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.ProjectNotFound)
  async listTasks(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectTasksParams,
    @Query() query: TaskListQuery,
  ): Promise<Page<TaskDto>> {
    return this.tasks.list(actor, params.projectId, query);
  }

  @Post('projects/:projectId/tasks')
  @ApiOperation({
    summary: 'Create a task in a project',
    description:
      'Any member may create a task. It starts as `todo` with the current user as its creator.',
  })
  @Serialize(TaskSerializer, { status: HttpStatus.CREATED, description: 'The created task' })
  @ApiErrors(
    ErrorCode.ValidationFailed,
    ErrorCode.ProjectNotFound,
    ErrorCode.AssigneeNotProjectMember,
  )
  async createTask(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectTasksParams,
    @Body() body: CreateTaskRequest,
  ): Promise<TaskDto> {
    return this.tasks.create(actor, params.projectId, body);
  }

  @Get('tasks/:taskId')
  @ApiOperation({
    summary: 'Get a task',
    description: 'Any member of the project the task belongs to may read it.',
  })
  @Serialize(TaskSerializer, { description: 'The task' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound)
  async getTask(@CurrentActor() actor: Actor, @Param() params: TaskParams): Promise<TaskDto> {
    return this.tasks.get(actor, params.taskId);
  }

  @Patch('tasks/:taskId')
  @ApiOperation({
    summary: 'Update a task',
    description: [
      'Partial update: only the fields present in the body change.',
      'Use it to move a task between statuses, reassign it or change its deadline.',
      'Any project member may update a task.',
    ].join(' '),
  })
  @Serialize(TaskSerializer, { description: 'The updated task' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound, ErrorCode.AssigneeNotProjectMember)
  async updateTask(
    @CurrentActor() actor: Actor,
    @Param() params: TaskParams,
    @Body() body: UpdateTaskRequest,
  ): Promise<TaskDto> {
    return this.tasks.update(actor, params.taskId, body);
  }

  @Delete('tasks/:taskId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a task',
    description:
      'Deletes the task with its attachments and comments. Any project member may do it.',
  })
  @ApiNoContentResponse({ description: 'The task is deleted' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound)
  async deleteTask(@CurrentActor() actor: Actor, @Param() params: TaskParams): Promise<void> {
    await this.tasks.delete(actor, params.taskId);
  }
}
