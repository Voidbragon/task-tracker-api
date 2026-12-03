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
import type { TaskAttachment } from '../../../domain/attachments/task-attachment.js';
import { TaskEntity } from './task.entity.js';
import { UserEntity } from './user.entity.js';

@Entity({ name: 'task_attachments' })
@Unique('task_attachments_storage_key_unique', ['storageKey'])
@Check('task_attachments_file_name_check', "btrim(file_name) <> ''")
@Check('task_attachments_content_type_check', "btrim(content_type) <> ''")
@Check('task_attachments_size_bytes_check', 'size_bytes > 0')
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

  @Column({ name: 'file_name', type: 'varchar', length: 255 })
  fileName!: string;

  @Column({ name: 'content_type', type: 'varchar', length: 255 })
  contentType!: string;

  @Column({
    name: 'size_bytes',
    type: 'bigint',
    transformer: { to: (value: number) => value, from: (value: string) => Number(value) },
  })
  sizeBytes!: number;

  @Column({ name: 'storage_key', type: 'varchar', length: 1024 })
  storageKey!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
