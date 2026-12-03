import type { Project } from '#domain/projects/project.js';
import type { Page, PageRequest } from '#application/common/pagination.js';

export interface NewProject {
  readonly key: string;
  readonly name: string;
  readonly description: string | null;
}

export interface ProjectChanges {
  readonly name?: string;
  readonly description?: string | null;
}

export abstract class ProjectRepository {
  abstract findById(id: string): Promise<Project | null>;
  abstract findByIdForUpdate(id: string): Promise<Project | null>;
  abstract findPageByMember(userId: string, page: PageRequest): Promise<Page<Project>>;
  abstract create(project: NewProject): Promise<Project>;
  abstract update(id: string, changes: ProjectChanges): Promise<Project | null>;
  abstract delete(id: string): Promise<boolean>;
}
