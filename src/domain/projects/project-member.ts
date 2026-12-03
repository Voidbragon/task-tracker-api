import type { ProjectRole } from './project-role.js';

export interface ProjectMember {
  readonly projectId: string;
  readonly userId: string;
  readonly role: ProjectRole;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
