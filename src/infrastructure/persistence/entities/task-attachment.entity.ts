import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  ForeignKey,
  Index,
  PrimaryColumn,
  Unique,
} from 'typeorm';
import type {
  TaskAttachment,
  TaskAttachmentMetaData,
} from '../../../domain/attachments/task-attachment.js';
import { TaskEntity } from './task.entity.js';
import { UserEntity } from './user.entity.js';

@Entity({ name: 'task_attachments' })
@Unique('task_attachments_task_id_slug_version_unique', ['taskId', 'slug', 'version'])
@Check('task_attachments_version_check', 'version > 0')
@Index('task_attachments_task_id_created_at_index', ['taskId', 'createdAt'])
@Index('task_attachments_uploaded_by_id_index', ['uploadedById'])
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

  @Column({ name: 'uploaded_by_id', type: 'uuid', nullable: true })
  @ForeignKey(() => UserEntity, {
    name: 'task_attachments_uploaded_by_id_foreign',
    onDelete: 'SET NULL',
  })
  uploadedById!: string | null;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name!: string;

  @Column({ name: 'slug', type: 'varchar', length: 255 })
  slug!: string;

  @Column({ name: 'version', type: 'integer', default: 1 })
  version!: number;

  @Column({ name: 'meta_data', type: 'jsonb', default: {} })
  metaData!: TaskAttachmentMetaData;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
