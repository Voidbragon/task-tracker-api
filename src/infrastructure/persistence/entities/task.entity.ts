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
import type { Task } from '../../../domain/tasks/task.js';
import { TaskStatus } from '../../../domain/tasks/task-status.js';
import { ProjectMemberEntity } from './project-member.entity.js';
import { ProjectEntity } from './project.entity.js';
import { UserEntity } from './user.entity.js';

@Entity({ name: 'tasks' })
@ForeignKey(() => ProjectMemberEntity, ['projectId', 'assigneeId'], ['projectId', 'userId'], {
  name: 'tasks_project_id_assignee_id_foreign',
  onDelete: 'SET NULL',
})
@Check('tasks_status_check', "status IN ('todo', 'in_progress', 'in_review', 'done')")
@Index('tasks_project_id_due_date_id_index', ['projectId', 'dueDate', 'id'])
@Index('tasks_project_id_status_due_date_index', ['projectId', 'status', 'dueDate'])
@Index('tasks_project_id_assignee_id_index', ['projectId', 'assigneeId'])
@Index('tasks_created_by_id_index', ['createdById'])
export class TaskEntity implements Task {
  @PrimaryColumn({
    name: 'id',
    type: 'uuid',
    default: () => 'uuidv7()',
    primaryKeyConstraintName: 'tasks_pkey',
  })
  id!: string;

  @Column({ name: 'project_id', type: 'uuid' })
  @ForeignKey(() => ProjectEntity, { name: 'tasks_project_id_foreign', onDelete: 'CASCADE' })
  projectId!: string;

  @Column({ name: 'title', type: 'varchar', length: 200 })
  title!: string;

  @Column({ name: 'description', type: 'varchar', length: 5000, nullable: true })
  description!: string | null;

  @Column({ name: 'status', type: 'varchar', length: 20, default: TaskStatus.Todo })
  status!: TaskStatus;

  @Column({ name: 'assignee_id', type: 'uuid', nullable: true })
  assigneeId!: string | null;

  @Column({ name: 'created_by_id', type: 'uuid', nullable: true })
  @ForeignKey(() => UserEntity, { name: 'tasks_created_by_id_foreign', onDelete: 'SET NULL' })
  createdById!: string | null;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  dueDate!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
