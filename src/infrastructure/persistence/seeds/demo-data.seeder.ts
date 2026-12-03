import type { DataSource, EntityManager, EntityTarget, ObjectLiteral } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import { ProjectMemberEntity } from '../entities/project-member.entity.js';
import { ProjectEntity } from '../entities/project.entity.js';
import { TaskAttachmentEntity } from '../entities/task-attachment.entity.js';
import { TaskCommentEntity } from '../entities/task-comment.entity.js';
import { TaskEntity } from '../entities/task.entity.js';
import { UserEntity } from '../entities/user.entity.js';
import { demoData } from './demo-data.js';

export class DemoDataSeeder {
  constructor(private readonly dataSource: DataSource) {}

  async run(): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await this.insertMissing(manager, UserEntity, demoData.users);
      await this.insertMissing(manager, ProjectEntity, demoData.projects);
      await this.insertMissing(manager, ProjectMemberEntity, demoData.projectMembers);
      await this.insertMissing(manager, TaskEntity, demoData.tasks);
      await this.insertMissing(manager, TaskAttachmentEntity, demoData.taskAttachments);
      await this.insertMissing(manager, TaskCommentEntity, demoData.taskComments);
    });
  }

  private async insertMissing<Entity extends ObjectLiteral>(
    manager: EntityManager,
    entity: EntityTarget<Entity>,
    rows: QueryDeepPartialEntity<Entity>[],
  ): Promise<void> {
    await manager.createQueryBuilder().insert().into(entity).values(rows).orIgnore().execute();
  }
}
