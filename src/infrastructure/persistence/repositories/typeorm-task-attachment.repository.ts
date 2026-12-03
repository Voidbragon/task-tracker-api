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

  findByIdForUpdate(id: string): Promise<TaskAttachment | null> {
    return this.attachments.findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
  }

  findByTask(taskId: string): Promise<TaskAttachment[]> {
    return this.attachments.find({
      where: { taskId },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
  }

  create(attachment: NewTaskAttachment): Promise<TaskAttachment> {
    return withConstraintErrors(this.constraintErrors, () =>
      this.attachments.save(this.attachments.create(attachment)),
    );
  }

  async touch(id: string): Promise<void> {
    await this.attachments.update({ id }, { updatedAt: () => 'now()' });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.attachments.delete({ id });
    return result.affected === 1;
  }
}
