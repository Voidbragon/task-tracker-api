import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { DataSource, EntityManager, EntityTarget, ObjectLiteral } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import { ProjectMemberEntity } from '../entities/project-member.entity.js';
import { ProjectEntity } from '../entities/project.entity.js';
import { TaskAttachmentVersionEntity } from '../entities/task-attachment-version.entity.js';
import { TaskAttachmentEntity } from '../entities/task-attachment.entity.js';
import { TaskCommentEntity } from '../entities/task-comment.entity.js';
import { TaskEntity } from '../entities/task.entity.js';
import { UserEntity } from '../entities/user.entity.js';
import { demoData } from './demo-data.js';

export class DemoDataSeeder {
  constructor(
    private readonly dataSource: DataSource,
    private readonly attachmentsPath: string,
  ) {}

  async run(): Promise<void> {
    const versions = demoData.taskAttachmentVersions.map(({ content, ...version }) => ({
      ...version,
      sizeBytes: Buffer.byteLength(content),
      checksumSha256: createHash('sha256').update(content).digest('hex'),
    }));
    for (const version of demoData.taskAttachmentVersions) {
      await this.writeFile(version.storageKey, version.content);
    }
    await this.dataSource.transaction(async (manager) => {
      await this.insertMissing(manager, UserEntity, demoData.users);
      await this.insertMissing(manager, ProjectEntity, demoData.projects);
      await this.insertMissing(manager, ProjectMemberEntity, demoData.projectMembers);
      await this.insertMissing(manager, TaskEntity, demoData.tasks);
      await this.insertMissing(manager, TaskAttachmentEntity, demoData.taskAttachments);
      await this.insertMissing(manager, TaskAttachmentVersionEntity, versions);
      await this.insertMissing(manager, TaskCommentEntity, demoData.taskComments);
    });
  }

  private async writeFile(key: string, content: string): Promise<void> {
    const path = join(this.attachmentsPath, key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
  }

  private async insertMissing<Entity extends ObjectLiteral>(
    manager: EntityManager,
    entity: EntityTarget<Entity>,
    rows: QueryDeepPartialEntity<Entity>[],
  ): Promise<void> {
    await manager.createQueryBuilder().insert().into(entity).values(rows).orIgnore().execute();
  }
}
