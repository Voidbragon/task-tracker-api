import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import {
  AttachmentVersionRepository,
  type NewAttachmentVersion,
  type StorageKeyScope,
} from '#application/attachments/attachment-version.repository.js';
import type { AttachmentVersion } from '#domain/attachments/attachment-version.js';
import { AttachmentVersionEntity } from '#infrastructure/persistence/entities/attachment-version.entity.js';
import { AttachmentEntity } from '#infrastructure/persistence/entities/attachment.entity.js';
import { TaskEntity } from '#infrastructure/persistence/entities/task.entity.js';

@Injectable()
export class TypeOrmAttachmentVersionRepository extends AttachmentVersionRepository {
  constructor(private readonly transactions: TransactionHost<TransactionalAdapterTypeOrm>) {
    super();
  }

  private get versions(): Repository<AttachmentVersionEntity> {
    return this.transactions.tx.getRepository(AttachmentVersionEntity);
  }

  find(attachmentId: string, version: number): Promise<AttachmentVersion | null> {
    return this.versions.findOneBy({ attachmentId, version });
  }

  findByAttachment(attachmentId: string): Promise<AttachmentVersion[]> {
    return this.versions.find({ where: { attachmentId }, order: { version: 'DESC' } });
  }

  async findLatestByTask(taskId: string): Promise<ReadonlyMap<string, AttachmentVersion>> {
    const latest = await this.versions
      .createQueryBuilder('version')
      .innerJoin(AttachmentEntity, 'attachment', 'attachment.id = version.attachmentId')
      .distinctOn(['version.attachmentId'])
      .where('attachment.taskId = :taskId', { taskId })
      .orderBy('version.attachmentId')
      .addOrderBy('version.version', 'DESC')
      .getMany();
    return new Map(latest.map((version) => [version.attachmentId, version]));
  }

  async findStorageKeys(scope: StorageKeyScope): Promise<string[]> {
    const query = this.versions
      .createQueryBuilder('version')
      .select('version.storageKey', 'storageKey')
      .innerJoin(AttachmentEntity, 'attachment', 'attachment.id = version.attachmentId')
      .innerJoin(TaskEntity, 'task', 'task.id = attachment.taskId');
    if ('projectId' in scope) {
      query.where('task.projectId = :projectId', scope);
    } else if ('taskId' in scope) {
      query.where('task.id = :taskId', scope);
    } else {
      query.where('attachment.id = :attachmentId', scope);
    }
    const rows = await query.getRawMany<{ storageKey: string }>();
    return rows.map((row) => row.storageKey);
  }

  async addNext(version: NewAttachmentVersion): Promise<AttachmentVersion> {
    const latest = await this.versions.maximum('version', { attachmentId: version.attachmentId });
    const saved = await this.versions.save({ ...version, version: (latest ?? 0) + 1 });
    return saved;
  }
}
