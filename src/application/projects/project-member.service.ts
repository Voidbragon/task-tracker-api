import { Injectable } from '@nestjs/common';
import type { ProjectMember } from '#domain/projects/project-member.js';
import { ProjectRole } from '#domain/projects/project-role.js';
import type { Actor } from '#application/common/actor.js';
import { ApplicationError } from '#application/common/application-error.js';
import { ErrorCode } from '#application/common/error-code.js';
import { UnitOfWork } from '#application/common/unit-of-work.js';
import { UserSummaries, type UserSummaryLookup } from '#application/users/user-summaries.js';
import { UserRepository } from '#application/users/user.repository.js';
import { AbstractProjectMemberService } from './abstract-project-member.service.js';
import { ProjectAccess } from './project-access.js';
import type {
  AddProjectMemberData,
  ChangeProjectMemberRoleData,
  ProjectMemberDto,
} from './project-member.dto.js';
import { ProjectMemberRepository } from './project-member.repository.js';
import { ProjectRepository } from './project.repository.js';

@Injectable()
export class ProjectMemberService extends AbstractProjectMemberService {
  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly projects: ProjectRepository,
    private readonly members: ProjectMemberRepository,
    private readonly users: UserRepository,
    private readonly summaries: UserSummaries,
    private readonly access: ProjectAccess,
  ) {
    super();
  }

  async list(actor: Actor, projectId: string): Promise<ProjectMemberDto[]> {
    await this.access.member(actor, projectId);
    const members = await this.members.findByProject(projectId);
    const users = await this.summaries.load(members.map((member) => member.userId));
    return members.map((member) => this.toDto(member, users));
  }

  async add(
    actor: Actor,
    projectId: string,
    data: AddProjectMemberData,
  ): Promise<ProjectMemberDto> {
    await this.access.owner(actor, projectId);
    const user = await this.users.findByEmail(data.email);
    if (user === null) {
      throw new ApplicationError(ErrorCode.UserNotFound, 'No user has this email');
    }
    const member = await this.members.add({ projectId, userId: user.id, role: data.role });
    const users = await this.summaries.load([member.userId]);
    return this.toDto(member, users);
  }

  async changeRole(
    actor: Actor,
    projectId: string,
    userId: string,
    data: ChangeProjectMemberRoleData,
  ): Promise<ProjectMemberDto> {
    const member = await this.unitOfWork.run(async () => {
      await this.lockProject(projectId);
      await this.access.owner(actor, projectId);
      const target = await this.existingMember(projectId, userId);
      if (data.role !== ProjectRole.Owner) {
        await this.keepAnOwner(target);
      }
      const changed = await this.members.changeRole(projectId, userId, data.role);
      return this.existing(changed);
    });
    const users = await this.summaries.load([member.userId]);
    return this.toDto(member, users);
  }

  async remove(actor: Actor, projectId: string, userId: string): Promise<void> {
    await this.unitOfWork.run(async () => {
      await this.lockProject(projectId);
      const membership = await this.access.member(actor, projectId);
      if (userId !== actor.userId && membership.role !== ProjectRole.Owner) {
        throw new ApplicationError(ErrorCode.Forbidden, 'Only project owners may remove others');
      }
      const target = await this.existingMember(projectId, userId);
      await this.keepAnOwner(target);
      await this.members.remove(projectId, userId);
    });
  }

  private async lockProject(projectId: string): Promise<void> {
    const project = await this.projects.findByIdForUpdate(projectId);
    if (project === null) {
      throw new ApplicationError(ErrorCode.ProjectNotFound, 'The project does not exist');
    }
  }

  private async existingMember(projectId: string, userId: string): Promise<ProjectMember> {
    const member = await this.members.find(projectId, userId);
    return this.existing(member);
  }

  private existing(member: ProjectMember | null): ProjectMember {
    if (member === null) {
      throw new ApplicationError(
        ErrorCode.ProjectMemberNotFound,
        'The user is not a member of the project',
      );
    }
    return member;
  }

  private async keepAnOwner(target: ProjectMember): Promise<void> {
    if (target.role !== ProjectRole.Owner) {
      return;
    }
    const owners = await this.members.countByRole(target.projectId, ProjectRole.Owner);
    if (owners === 1) {
      throw new ApplicationError(ErrorCode.LastProjectOwner, 'A project must keep an owner');
    }
  }

  private toDto(member: ProjectMember, users: UserSummaryLookup): ProjectMemberDto {
    const user = users.of(member.userId);
    if (user === null) {
      throw new ApplicationError(ErrorCode.UserNotFound, 'The user does not exist');
    }
    return { user, role: member.role, joinedAt: member.createdAt };
  }
}
