import {
  Column,
  CreateDateColumn,
  Entity,
  ForeignKey,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Comment } from '#domain/comments/comment.js';
import { TaskEntity } from './task.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('comments')
@Index(['taskId', 'createdAt'])
@Index(['authorId'])
export class CommentEntity implements Comment {
  @PrimaryColumn({ type: 'uuid', default: () => 'uuidv7()' })
  id!: string;

  @Column({ type: 'uuid' })
  @ForeignKey(() => TaskEntity, { onDelete: 'CASCADE' })
  taskId!: string;

  @Column({ type: 'uuid', nullable: true })
  @ForeignKey(() => UserEntity, { onDelete: 'SET NULL' })
  authorId!: string | null;

  @Column({ type: 'varchar', length: 5000 })
  body!: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
