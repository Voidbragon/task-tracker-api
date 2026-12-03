import { Injectable } from '@nestjs/common';
import { In, type Repository } from 'typeorm';
import {
  AttachmentVersionRepository,
  type NewAttachmentVersion,
  type StorageKeyScope,
} from '../../../application/attachments/attachment-version.repository.js';
import { ApplicationError } from '../../../application/common/application-error.js';
import { ErrorCode } from '../../../application/common/error-code.js';
import type { AttachmentVersion } from '../../../domain/attachments/attachment-version.js';
import { withConstraintErrors, type ConstraintErrors } from '../constraint-errors.js';
import { TaskAttachmentEntity } from '../entities/task-attachment.entity.js';
import { TaskAttachmentVersionEntity } from '../entities/task-attachment-version.entity.js';
import { TaskEntity } from '../entities/task.entity.js';
import { TypeOrmUnitOfWork } from '../typeorm-unit-of-work.js';

@Injectable()
export class TypeOrmAttachmentVersionRepository extends AttachmentVersionRepository {
  private readonly constraintErrors: ConstraintErrors = new Map([
    [
      'task_attachment_versions_attachment_id_foreign',
      () => new ApplicationError(ErrorCode.AttachmentNotFound, 'The attachment does not exist'),
    ],
  ]);

  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {
    super();
  }

  private get versions(): Repository<TaskAttachmentVersionEntity> {
    return this.unitOfWork.manager.getRepository(TaskAttachmentVersionEntity);
  }

  find(attachmentId: string, version: number): Promise<AttachmentVersion | null> {
    return this.versions.findOneBy({ attachmentId, version });
  }

  findByAttachment(attachmentId: string): Promise<AttachmentVersion[]> {
    return this.versions.find({ where: { attachmentId }, order: { version: 'DESC' } });
  }

  findLatest(attachmentIds: readonly string[]): Promise<AttachmentVersion[]> {
    if (attachmentIds.length === 0) {
      return Promise.resolve([]);
    }
    return this.versions
      .createQueryBuilder('version')
      .distinctOn(['version.attachmentId'])
      .where({ attachmentId: In([...attachmentIds]) })
      .orderBy('version.attachmentId')
      .addOrderBy('version.version', 'DESC')
      .getMany();
  }

  async findStorageKeys(scope: StorageKeyScope): Promise<string[]> {
    const query = this.versions
      .createQueryBuilder('version')
      .select('version.storageKey', 'storageKey')
      .innerJoin(TaskAttachmentEntity, 'attachment', 'attachment.id = version.attachmentId')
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

  addNext(version: NewAttachmentVersion): Promise<AttachmentVersion> {
    return withConstraintErrors(this.constraintErrors, async () => {
      const latest = await this.versions.maximum('version', {
        attachmentId: version.attachmentId,
      });
      const next = this.versions.create({ ...version, version: (latest ?? 0) + 1 });
      const saved = await this.versions.save(next);
      return saved;
    });
  }
}
