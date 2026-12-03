import type { Actor } from '#application/common/actor.js';
import type {
  AddProjectMemberData,
  ChangeProjectMemberRoleData,
  ProjectMemberDto,
} from './project-member.dto.js';

export abstract class AbstractProjectMemberService {
  abstract list(actor: Actor, projectId: string): Promise<ProjectMemberDto[]>;
  abstract add(
    actor: Actor,
    projectId: string,
    data: AddProjectMemberData,
  ): Promise<ProjectMemberDto>;
  abstract changeRole(
    actor: Actor,
    projectId: string,
    userId: string,
    data: ChangeProjectMemberRoleData,
  ): Promise<ProjectMemberDto>;
  abstract remove(actor: Actor, projectId: string, userId: string): Promise<void>;
}
