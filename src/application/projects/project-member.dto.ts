import type { ProjectRole } from '#domain/projects/project-role.js';
import type { UserSummaryDto } from '#application/users/user.dto.js';

export interface ProjectMemberDto {
  readonly user: UserSummaryDto;
  readonly role: ProjectRole;
  readonly joinedAt: Date;
}

export interface AddProjectMemberData {
  readonly email: string;
  readonly role: ProjectRole;
}

export interface ChangeProjectMemberRoleData {
  readonly role: ProjectRole;
}
