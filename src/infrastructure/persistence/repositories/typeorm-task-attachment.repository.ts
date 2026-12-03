import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import {
  TaskAttachmentRepository,
  type NewTaskAttachment,
} from '../../../application/attachments/task-attachment.repository.js';
import { ApplicationError } from '../../../application/common/application-error.js';
import { ErrorCode } from '../../../application/common/error-code.js';
import type { TaskAttachment } from '../../../domain/attachments/task-attachment.js';
import { withConstraintErrors, type ConstraintErrors } from '../constraint-errors.js';
import { TaskAttachmentEntity } from '../entities/task-attachment.entity.js';
import { TypeOrmUnitOfWork } from '../typeorm-unit-of-work.js';

@Injectable()
export class TypeOrmTaskAttachmentRepository extends TaskAttachmentRepository {
  private readonly constraintErrors: ConstraintErrors = new Map([
    [
      'task_attachments_task_id_foreign',
      () => new ApplicationError(ErrorCode.TaskNotFound, 'The task does not exist'),
    ],
  ]);

  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {
    super();
  }

  private get attachments(): Repository<TaskAttachmentEntity> {
    return this.unitOfWork.manager.getRepository(TaskAttachmentEntity);
  }

  findById(id: string): Promise<TaskAttachment | null> {
    return this.attachments.findOneBy({ id });
  }

  findByTask(taskId: string): Promise<TaskAttachment[]> {
    return this.attachments.find({
      where: { taskId },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
  }

  create(attachment: NewTaskAttachment): Promise<TaskAttachment> {
    return withConstraintErrors(this.constraintErrors, async () => {
      const latestVersion = await this.attachments.maximum('version', {
        taskId: attachment.taskId,
        slug: attachment.slug,
      });
      return this.attachments.save(
        this.attachments.create({ ...attachment, version: (latestVersion ?? 0) + 1 }),
      );
    });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.attachments.delete({ id });
    return result.affected === 1;
  }
}
