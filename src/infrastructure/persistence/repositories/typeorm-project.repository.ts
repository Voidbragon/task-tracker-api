import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { ApplicationError } from '../../../application/common/application-error.js';
import { ErrorCode } from '../../../application/common/error-code.js';
import {
  pageOffset,
  toPage,
  type Page,
  type PageRequest,
} from '../../../application/common/pagination.js';
import {
  ProjectRepository,
  type NewProject,
  type ProjectChanges,
} from '../../../application/projects/project.repository.js';
import type { Project } from '../../../domain/projects/project.js';
import { withConstraintErrors, type ConstraintErrors } from '../constraint-errors.js';
import { hasChanges } from '../has-changes.js';
import { ProjectMemberEntity } from '../entities/project-member.entity.js';
import { ProjectEntity } from '../entities/project.entity.js';
import { TypeOrmUnitOfWork } from '../typeorm-unit-of-work.js';

@Injectable()
export class TypeOrmProjectRepository extends ProjectRepository {
  private readonly constraintErrors: ConstraintErrors = new Map([
    [
      'projects_key_unique',
      () => new ApplicationError(ErrorCode.ProjectKeyTaken, 'The project key is already in use'),
    ],
  ]);

  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {
    super();
  }

  private get projects(): Repository<ProjectEntity> {
    return this.unitOfWork.manager.getRepository(ProjectEntity);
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
    return withConstraintErrors(this.constraintErrors, () =>
      this.projects.save(this.projects.create(project)),
    );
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
