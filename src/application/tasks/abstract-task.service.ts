import type { Actor } from '#application/common/actor.js';
import type { Page } from '#application/common/pagination.js';
import type { CreateTaskData, TaskDto, TaskListCriteria, UpdateTaskData } from './task.dto.js';

export abstract class AbstractTaskService {
  abstract list(
    actor: Actor,
    projectId: string,
    criteria: TaskListCriteria,
  ): Promise<Page<TaskDto>>;
  abstract create(actor: Actor, projectId: string, data: CreateTaskData): Promise<TaskDto>;
  abstract get(actor: Actor, taskId: string): Promise<TaskDto>;
  abstract update(actor: Actor, taskId: string, data: UpdateTaskData): Promise<TaskDto>;
  abstract delete(actor: Actor, taskId: string): Promise<void>;
}
