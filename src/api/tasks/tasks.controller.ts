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
import type { Actor } from '../../application/common/actor.js';
import { ErrorCode } from '../../application/common/error-code.js';
import type { TaskDto } from '../../application/tasks/task.dto.js';
import { TaskService } from '../../application/tasks/task.service.js';
import { CurrentActor } from '../auth/current-actor.decorator.js';
import { Protected } from '../auth/protected.decorator.js';
import { ApiVersionHeader } from '../common/api-version.js';
import { DataResponse, PageResponse } from '../common/envelope.js';
import { ApiData, ApiErrors, ApiPage } from '../common/openapi.js';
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
  constructor(private readonly tasks: TaskService) {}

  @Get('projects/:projectId/tasks')
  @ApiOperation({
    summary: 'List the tasks of a project',
    description:
      'Sorted by deadline, earliest first; tasks without a deadline come last. Filters combine with AND.',
  })
  @ApiPage(TaskSerializer, 'A page of tasks')
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.ProjectNotFound)
  async listTasks(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectTasksParams,
    @Query() query: TaskListQuery,
  ): Promise<PageResponse<TaskDto>> {
    const page = await this.tasks.list(actor, params.projectId, query);
    return PageResponse.from(page);
  }

  @Post('projects/:projectId/tasks')
  @ApiOperation({
    summary: 'Create a task in a project',
    description:
      'Any project member may create a task. It starts in the `todo` status; the current user is recorded as creator.',
  })
  @ApiData(TaskSerializer, { status: HttpStatus.CREATED, description: 'The created task' })
  @ApiErrors(
    ErrorCode.ValidationFailed,
    ErrorCode.ProjectNotFound,
    ErrorCode.AssigneeNotProjectMember,
  )
  async createTask(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectTasksParams,
    @Body() body: CreateTaskRequest,
  ): Promise<DataResponse<TaskDto>> {
    const task = await this.tasks.create(actor, params.projectId, body);
    return new DataResponse(task);
  }

  @Get('tasks/:taskId')
  @ApiOperation({
    summary: 'Get a task',
    description: 'Any member of the project the task belongs to may read it.',
  })
  @ApiData(TaskSerializer, { description: 'The task' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound)
  async getTask(
    @CurrentActor() actor: Actor,
    @Param() params: TaskParams,
  ): Promise<DataResponse<TaskDto>> {
    const task = await this.tasks.get(actor, params.taskId);
    return new DataResponse(task);
  }

  @Patch('tasks/:taskId')
  @ApiOperation({
    summary: 'Update a task',
    description:
      'Partial update: only the fields present in the body change. Use it to move a task between statuses, reassign it or change its deadline. Any project member may update a task.',
  })
  @ApiData(TaskSerializer, { description: 'The updated task' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound, ErrorCode.AssigneeNotProjectMember)
  async updateTask(
    @CurrentActor() actor: Actor,
    @Param() params: TaskParams,
    @Body() body: UpdateTaskRequest,
  ): Promise<DataResponse<TaskDto>> {
    const task = await this.tasks.update(actor, params.taskId, body);
    return new DataResponse(task);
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
