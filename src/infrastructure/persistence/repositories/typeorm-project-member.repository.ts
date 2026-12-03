import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { ApplicationError } from '../../../application/common/application-error.js';
import { ErrorCode } from '../../../application/common/error-code.js';
import {
  ProjectMemberRepository,
  type NewProjectMember,
} from '../../../application/projects/project-member.repository.js';
import type { ProjectMember } from '../../../domain/projects/project-member.js';
import type { ProjectRole } from '../../../domain/projects/project-role.js';
import { withConstraintErrors, type ConstraintErrors } from '../constraint-errors.js';
import { ProjectMemberEntity } from '../entities/project-member.entity.js';
import { TypeOrmUnitOfWork } from '../typeorm-unit-of-work.js';

@Injectable()
export class TypeOrmProjectMemberRepository extends ProjectMemberRepository {
  private readonly constraintErrors: ConstraintErrors = new Map([
    [
      'project_members_pkey',
      () =>
        new ApplicationError(
          ErrorCode.ProjectMemberExists,
          'The user is already a member of the project',
        ),
    ],
    [
      'project_members_project_id_foreign',
      () => new ApplicationError(ErrorCode.ProjectNotFound, 'The project does not exist'),
    ],
    [
      'project_members_user_id_foreign',
      () => new ApplicationError(ErrorCode.UserNotFound, 'The user does not exist'),
    ],
  ]);

  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {
    super();
  }

  private get members(): Repository<ProjectMemberEntity> {
    return this.unitOfWork.manager.getRepository(ProjectMemberEntity);
  }

  find(projectId: string, userId: string): Promise<ProjectMember | null> {
    return this.members.findOneBy({ projectId, userId });
  }

  findByProject(projectId: string): Promise<ProjectMember[]> {
    return this.members.find({
      where: { projectId },
      order: { createdAt: 'ASC', userId: 'ASC' },
    });
  }

  countByRole(projectId: string, role: ProjectRole): Promise<number> {
    return this.members.countBy({ projectId, role });
  }

  add(member: NewProjectMember): Promise<ProjectMember> {
    return withConstraintErrors(this.constraintErrors, async () => {
      await this.members.insert(member);
      const added = await this.members.findOneByOrFail({
        projectId: member.projectId,
        userId: member.userId,
      });
      return added;
    });
  }

  async changeRole(
    projectId: string,
    userId: string,
    role: ProjectRole,
  ): Promise<ProjectMember | null> {
    await this.members.update({ projectId, userId }, { role });
    const member = await this.members.findOneBy({ projectId, userId });
    return member;
  }

  async remove(projectId: string, userId: string): Promise<boolean> {
    const result = await this.members.delete({ projectId, userId });
    return result.affected === 1;
  }
}
