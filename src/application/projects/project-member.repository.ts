import type { ProjectMember } from '../../domain/projects/project-member.js';
import type { ProjectRole } from '../../domain/projects/project-role.js';

export interface NewProjectMember {
  readonly projectId: string;
  readonly userId: string;
  readonly role: ProjectRole;
}

export abstract class ProjectMemberRepository {
  abstract find(projectId: string, userId: string): Promise<ProjectMember | null>;
  abstract findByProject(projectId: string): Promise<ProjectMember[]>;
  abstract countByRole(projectId: string, role: ProjectRole): Promise<number>;
  abstract add(member: NewProjectMember): Promise<ProjectMember>;
  abstract changeRole(
    projectId: string,
    userId: string,
    role: ProjectRole,
  ): Promise<ProjectMember | null>;
  abstract remove(projectId: string, userId: string): Promise<boolean>;
}
