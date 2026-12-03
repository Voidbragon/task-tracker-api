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
import type { ProjectMember } from '../../../domain/projects/project-member.js';
import { ProjectRole } from '../../../domain/projects/project-role.js';
import { ProjectEntity } from './project.entity.js';
import { UserEntity } from './user.entity.js';

@Entity({ name: 'project_members' })
@Check('project_members_role_check', "role IN ('owner', 'member')")
@Index('project_members_user_id_index', ['userId'])
export class ProjectMemberEntity implements ProjectMember {
  @PrimaryColumn({
    name: 'project_id',
    type: 'uuid',
    primaryKeyConstraintName: 'project_members_pkey',
  })
  @ForeignKey(() => ProjectEntity, {
    name: 'project_members_project_id_foreign',
    onDelete: 'CASCADE',
  })
  projectId!: string;

  @PrimaryColumn({
    name: 'user_id',
    type: 'uuid',
    primaryKeyConstraintName: 'project_members_pkey',
  })
  @ForeignKey(() => UserEntity, { name: 'project_members_user_id_foreign', onDelete: 'CASCADE' })
  userId!: string;

  @Column({ name: 'role', type: 'varchar', length: 20 })
  role!: ProjectRole;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
