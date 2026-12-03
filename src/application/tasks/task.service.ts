import { Injectable } from '@nestjs/common';
import { AttachmentFiles } from '#application/attachments/attachment-files.js';
import type { Actor } from '#application/common/actor.js';
import { ApplicationError } from '#application/common/application-error.js';
import { ErrorCode } from '#application/common/error-code.js';
import type { Page } from '#application/common/pagination.js';
import { ProjectAccess } from '#application/projects/project-access.js';
import { UserSummaries, type UserSummaryLookup } from '#application/users/user-summaries.js';
import { TaskStatus } from '#domain/tasks/task-status.js';
import type { Task } from '#domain/tasks/task.js';
import { AbstractTaskService } from './abstract-task.service.js';
import type { CreateTaskData, TaskDto, TaskListCriteria, UpdateTaskData } from './task.dto.js';
import { TaskRepository } from './task.repository.js';

@Injectable()
export class TaskService extends AbstractTaskService {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly access: ProjectAccess,
    private readonly summaries: UserSummaries,
    private readonly files: AttachmentFiles,
  ) {
    super();
  }

  async list(actor: Actor, projectId: string, criteria: TaskListCriteria): Promise<Page<TaskDto>> {
    await this.access.member(actor, projectId);
    const { page, perPage, ...filters } = criteria;
    const tasks = await this.tasks.findPage({ projectId, ...filters }, { page, perPage });
    const users = await this.usersOf(tasks.items);
    return { ...tasks, items: tasks.items.map((task) => this.toDto(task, users)) };
  }

  async create(actor: Actor, projectId: string, data: CreateTaskData): Promise<TaskDto> {
    await this.access.member(actor, projectId);
    const task = await this.tasks.create({
      ...data,
      projectId,
      status: TaskStatus.Todo,
      createdById: actor.userId,
    });
    return this.single(task);
  }

  async get(actor: Actor, taskId: string): Promise<TaskDto> {
    const { task } = await this.access.task(actor, taskId);
    return this.single(task);
  }

  async update(actor: Actor, taskId: string, data: UpdateTaskData): Promise<TaskDto> {
    await this.access.task(actor, taskId);
    const task = await this.tasks.update(taskId, data);
    if (task === null) {
      throw new ApplicationError(ErrorCode.TaskNotFound, 'The task does not exist');
    }
    return this.single(task);
  }

  async delete(actor: Actor, taskId: string): Promise<void> {
    await this.access.task(actor, taskId);
    await this.files.removeAfter({ taskId }, async () => {
      await this.tasks.delete(taskId);
    });
  }

  private async single(task: Task): Promise<TaskDto> {
    const users = await this.usersOf([task]);
    return this.toDto(task, users);
  }

  private usersOf(tasks: readonly Task[]): Promise<UserSummaryLookup> {
    return this.summaries.load(tasks.flatMap((task) => [task.assigneeId, task.createdById]));
  }

  private toDto(task: Task, users: UserSummaryLookup): TaskDto {
    return {
      id: task.id,
      projectId: task.projectId,
      title: task.title,
      description: task.description,
      status: task.status,
      assignee: users.of(task.assigneeId),
      createdBy: users.of(task.createdById),
      dueDate: task.dueDate,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }
}
