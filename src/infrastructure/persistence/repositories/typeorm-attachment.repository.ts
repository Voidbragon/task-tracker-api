import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import {
  AttachmentRepository,
  type NewAttachment,
} from '#application/attachments/attachment.repository.js';
import type { Attachment } from '#domain/attachments/attachment.js';
import { AttachmentEntity } from '#infrastructure/persistence/entities/attachment.entity.js';

@Injectable()
export class TypeOrmAttachmentRepository extends AttachmentRepository {
  constructor(private readonly transactions: TransactionHost<TransactionalAdapterTypeOrm>) {
    super();
  }

  private get attachments(): Repository<AttachmentEntity> {
    return this.transactions.tx.getRepository(AttachmentEntity);
  }

  findById(id: string): Promise<Attachment | null> {
    return this.attachments.findOneBy({ id });
  }

  findByIdForUpdate(id: string): Promise<Attachment | null> {
    return this.attachments.findOne({ where: { id }, lock: { mode: 'pessimistic_write' } });
  }

  findByTask(taskId: string): Promise<Attachment[]> {
    return this.attachments.find({
      where: { taskId },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
  }

  create(attachment: NewAttachment): Promise<Attachment> {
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
