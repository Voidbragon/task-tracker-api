import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { pageOffset, toPage, type Page, type PageRequest } from '#application/common/pagination.js';
import {
  ProjectRepository,
  type NewProject,
  type ProjectChanges,
} from '#application/projects/project.repository.js';
import type { Project } from '#domain/projects/project.js';
import { ProjectMemberEntity } from '#infrastructure/persistence/entities/project-member.entity.js';
import { ProjectEntity } from '#infrastructure/persistence/entities/project.entity.js';
import { hasChanges } from '#infrastructure/persistence/has-changes.js';

@Injectable()
export class TypeOrmProjectRepository extends ProjectRepository {
  constructor(private readonly transactions: TransactionHost<TransactionalAdapterTypeOrm>) {
    super();
  }

  private get projects(): Repository<ProjectEntity> {
    return this.transactions.tx.getRepository(ProjectEntity);
  }

  findById(id: string): Promise<Project | null> {
    return this.projects.findOneBy({ id });
  }

  findByIdForUpdate(id: string): Promise<Project | null> {
    return this.projects.findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
  }

  async findPageByMember(userId: string, page: PageRequest): Promise<Page<Project>> {
    const [items, total] = await this.projects
      .createQueryBuilder('project')
      .innerJoin(ProjectMemberEntity, 'member', 'member.projectId = project.id')
      .where('member.userId = :userId', { userId })
      .orderBy('project.name', 'ASC')
      .addOrderBy('project.id', 'ASC')
      .skip(pageOffset(page))
      .take(page.perPage)
      .getManyAndCount();
    return toPage(items, total, page);
  }

  create(project: NewProject): Promise<Project> {
    return this.projects.save(project);
  }

  async update(id: string, changes: ProjectChanges): Promise<Project | null> {
    if (hasChanges(changes)) {
      await this.projects.update({ id }, changes);
    }
    const project = await this.projects.findOneBy({ id });
    return project;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.projects.delete({ id });
    return result.affected === 1;
  }
}
