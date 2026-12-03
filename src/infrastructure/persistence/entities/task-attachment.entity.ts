import {
  Column,
  CreateDateColumn,
  Entity,
  ForeignKey,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { TaskAttachment } from '../../../domain/attachments/task-attachment.js';
import { TaskEntity } from './task.entity.js';

@Entity({ name: 'task_attachments' })
@Index('task_attachments_task_id_created_at_index', ['taskId', 'createdAt'])
export class TaskAttachmentEntity implements TaskAttachment {
  @PrimaryColumn({
    name: 'id',
    type: 'uuid',
    default: () => 'uuidv7()',
    primaryKeyConstraintName: 'task_attachments_pkey',
  })
  id!: string;

  @Column({ name: 'task_id', type: 'uuid' })
  @ForeignKey(() => TaskEntity, { name: 'task_attachments_task_id_foreign', onDelete: 'CASCADE' })
  taskId!: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
