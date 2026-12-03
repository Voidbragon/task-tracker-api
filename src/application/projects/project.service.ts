import { Injectable } from '@nestjs/common';
import { AttachmentFiles } from '#application/attachments/attachment-files.js';
import type { Actor } from '#application/common/actor.js';
import { ApplicationError } from '#application/common/application-error.js';
import { ErrorCode } from '#application/common/error-code.js';
import type { Page, PageRequest } from '#application/common/pagination.js';
import { UnitOfWork } from '#application/common/unit-of-work.js';
import { ProjectRole } from '#domain/projects/project-role.js';
import type { Project } from '#domain/projects/project.js';
import { AbstractProjectService } from './abstract-project.service.js';
import { ProjectAccess } from './project-access.js';
import { ProjectMemberRepository } from './project-member.repository.js';
import type { CreateProjectData, ProjectDto, UpdateProjectData } from './project.dto.js';
import { ProjectRepository } from './project.repository.js';

@Injectable()
export class ProjectService extends AbstractProjectService {
  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly projects: ProjectRepository,
    private readonly members: ProjectMemberRepository,
    private readonly access: ProjectAccess,
    private readonly files: AttachmentFiles,
  ) {
    super();
  }

  async list(actor: Actor, page: PageRequest): Promise<Page<ProjectDto>> {
    const projects = await this.projects.findPageByMember(actor.userId, page);
    return { ...projects, items: projects.items.map((project) => this.toDto(project)) };
  }

  async create(actor: Actor, data: CreateProjectData): Promise<ProjectDto> {
    const project = await this.unitOfWork.run(async () => {
      const created = await this.projects.create(data);
      await this.members.add({
        projectId: created.id,
        userId: actor.userId,
        role: ProjectRole.Owner,
      });
      return created;
    });
    return this.toDto(project);
  }

  async get(actor: Actor, projectId: string): Promise<ProjectDto> {
    await this.access.member(actor, projectId);
    const project = await this.projects.findById(projectId);
    return this.toDto(this.found(project));
  }

  async update(actor: Actor, projectId: string, data: UpdateProjectData): Promise<ProjectDto> {
    await this.access.owner(actor, projectId);
    const project = await this.projects.update(projectId, data);
    return this.toDto(this.found(project));
  }

  async delete(actor: Actor, projectId: string): Promise<void> {
    await this.access.owner(actor, projectId);
    await this.files.removeAfter({ projectId }, async () => {
      await this.projects.delete(projectId);
    });
  }

  private found(project: Project | null): Project {
    if (project === null) {
      throw new ApplicationError(ErrorCode.ProjectNotFound, 'The project does not exist');
    }
    return project;
  }

  private toDto(project: Project): ProjectDto {
    return {
      id: project.id,
      key: project.key,
      name: project.name,
      description: project.description,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }
}
