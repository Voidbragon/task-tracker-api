import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import {
  ProjectMemberRepository,
  type NewProjectMember,
} from '#application/projects/project-member.repository.js';
import type { ProjectMember } from '#domain/projects/project-member.js';
import type { ProjectRole } from '#domain/projects/project-role.js';
import { ProjectMemberEntity } from '#infrastructure/persistence/entities/project-member.entity.js';

@Injectable()
export class TypeOrmProjectMemberRepository extends ProjectMemberRepository {
  constructor(private readonly transactions: TransactionHost<TransactionalAdapterTypeOrm>) {
    super();
  }

  private get members(): Repository<ProjectMemberEntity> {
    return this.transactions.tx.getRepository(ProjectMemberEntity);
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

  async add(member: NewProjectMember): Promise<ProjectMember> {
    await this.members.insert(member);
    const added = await this.members.findOneByOrFail({
      projectId: member.projectId,
      userId: member.userId,
    });
    return added;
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
