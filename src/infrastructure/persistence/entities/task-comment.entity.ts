import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  ForeignKey,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { TaskComment } from '../../../domain/comments/task-comment.js';
import { TaskEntity } from './task.entity.js';
import { UserEntity } from './user.entity.js';

@Entity({ name: 'task_comments' })
@Index('task_comments_task_id_created_at_index', ['taskId', 'createdAt'])
@Index('task_comments_author_id_index', ['authorId'])
export class TaskCommentEntity implements TaskComment {
  @PrimaryColumn({
    name: 'id',
    type: 'uuid',
    default: () => 'uuidv7()',
    primaryKeyConstraintName: 'task_comments_pkey',
  })
  id!: string;

  @Column({ name: 'task_id', type: 'uuid' })
  @ForeignKey(() => TaskEntity, { name: 'task_comments_task_id_foreign', onDelete: 'CASCADE' })
  taskId!: string;

  @Column({ name: 'author_id', type: 'uuid', nullable: true })
  @ForeignKey(() => UserEntity, { name: 'task_comments_author_id_foreign', onDelete: 'SET NULL' })
  authorId!: string | null;

  @Column({ name: 'body', type: 'varchar', length: 5000 })
  body!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
