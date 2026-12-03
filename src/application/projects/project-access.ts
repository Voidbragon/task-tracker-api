import { Injectable } from '@nestjs/common';
import type { Actor } from '#application/common/actor.js';
import { ApplicationError } from '#application/common/application-error.js';
import { ErrorCode } from '#application/common/error-code.js';
import { TaskRepository } from '#application/tasks/task.repository.js';
import type { ProjectMember } from '#domain/projects/project-member.js';
import { ProjectRole } from '#domain/projects/project-role.js';
import type { Task } from '#domain/tasks/task.js';
import { ProjectMemberRepository } from './project-member.repository.js';

export interface TaskAccess {
  readonly task: Task;
  readonly membership: ProjectMember;
}

@Injectable()
export class ProjectAccess {
  constructor(
    private readonly members: ProjectMemberRepository,
    private readonly tasks: TaskRepository,
  ) {}

  async member(actor: Actor, projectId: string): Promise<ProjectMember> {
    const membership = await this.members.find(projectId, actor.userId);
    if (membership === null) {
      throw new ApplicationError(ErrorCode.ProjectNotFound, 'The project does not exist');
    }
    return membership;
  }

  async owner(actor: Actor, projectId: string): Promise<ProjectMember> {
    const membership = await this.member(actor, projectId);
    if (membership.role !== ProjectRole.Owner) {
      throw new ApplicationError(ErrorCode.Forbidden, 'Only project owners may do this');
    }
    return membership;
  }

  async task(
    actor: Actor,
    taskId: string,
    notFound: () => ApplicationError = () =>
      new ApplicationError(ErrorCode.TaskNotFound, 'The task does not exist'),
  ): Promise<TaskAccess> {
    const task = await this.tasks.findById(taskId);
    if (task === null) {
      throw notFound();
    }
    const membership = await this.members.find(task.projectId, actor.userId);
    if (membership === null) {
      throw notFound();
    }
    return { task, membership };
  }
}
