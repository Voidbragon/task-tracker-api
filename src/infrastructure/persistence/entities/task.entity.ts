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
import { TaskStatus } from '#domain/tasks/task-status.js';
import type { Task } from '#domain/tasks/task.js';
import { ProjectMemberEntity } from './project-member.entity.js';
import { ProjectEntity } from './project.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('tasks')
@ForeignKey(() => ProjectMemberEntity, ['projectId', 'assigneeId'], ['projectId', 'userId'], {
  onDelete: 'SET NULL',
})
@Check('tasks_status_check', "status IN ('todo', 'in_progress', 'in_review', 'done')")
@Index(['projectId', 'dueDate', 'id'])
@Index(['projectId', 'status', 'dueDate'])
@Index(['projectId', 'assigneeId'])
@Index(['createdById'])
export class TaskEntity implements Task {
  @PrimaryColumn({ type: 'uuid', default: () => 'uuidv7()' })
  id!: string;

  @Column({ type: 'uuid' })
  @ForeignKey(() => ProjectEntity, { onDelete: 'CASCADE' })
  projectId!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'varchar', length: 5000, nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 20, default: TaskStatus.Todo })
  status!: TaskStatus;

  @Column({ type: 'uuid', nullable: true })
  assigneeId!: string | null;

  @Column({ type: 'uuid', nullable: true })
  @ForeignKey(() => UserEntity, { onDelete: 'SET NULL' })
  createdById!: string | null;

  @Column({ type: 'date', nullable: true })
  dueDate!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
