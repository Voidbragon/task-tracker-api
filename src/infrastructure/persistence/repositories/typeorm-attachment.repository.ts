import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import {
  TaskAttachmentRepository,
  type NewTaskAttachment,
} from '#application/attachments/task-attachment.repository.js';
import type { TaskAttachment } from '#domain/attachments/task-attachment.js';
import { TaskAttachmentEntity } from '#infrastructure/persistence/entities/task-attachment.entity.js';

@Injectable()
export class TypeOrmTaskAttachmentRepository extends TaskAttachmentRepository {
  constructor(private readonly transactions: TransactionHost<TransactionalAdapterTypeOrm>) {
    super();
  }

  private get attachments(): Repository<TaskAttachmentEntity> {
    return this.transactions.tx.getRepository(TaskAttachmentEntity);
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
    return this.attachments.save(attachment);
  }

  async touch(id: string): Promise<void> {
    await this.attachments.update({ id }, { updatedAt: () => 'now()' });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.attachments.delete({ id });
    return result.affected === 1;
  }
}
