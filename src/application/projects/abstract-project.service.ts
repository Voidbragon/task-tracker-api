import type { Actor } from '#application/common/actor.js';
import type { Page, PageRequest } from '#application/common/pagination.js';
import type { CreateProjectData, ProjectDto, UpdateProjectData } from './project.dto.js';

export abstract class AbstractProjectService {
  abstract list(actor: Actor, page: PageRequest): Promise<Page<ProjectDto>>;
  abstract create(actor: Actor, data: CreateProjectData): Promise<ProjectDto>;
  abstract get(actor: Actor, projectId: string): Promise<ProjectDto>;
  abstract update(actor: Actor, projectId: string, data: UpdateProjectData): Promise<ProjectDto>;
  abstract delete(actor: Actor, projectId: string): Promise<void>;
}
