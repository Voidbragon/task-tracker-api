import {
  Column,
  CreateDateColumn,
  Entity,
  ForeignKey,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Attachment } from '#domain/attachments/attachment.js';
import { TaskEntity } from './task.entity.js';

@Entity({ name: 'attachments' })
@Index('attachments_task_id_created_at_index', ['taskId', 'createdAt'])
export class AttachmentEntity implements Attachment {
  @PrimaryColumn({
    name: 'id',
    type: 'uuid',
    default: () => 'uuidv7()',
    primaryKeyConstraintName: 'attachments_pkey',
  })
  id!: string;

  @Column({ name: 'task_id', type: 'uuid' })
  @ForeignKey(() => TaskEntity, { name: 'attachments_task_id_foreign', onDelete: 'CASCADE' })
  taskId!: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
