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
import type { ProjectMember } from '#domain/projects/project-member.js';
import { ProjectRole } from '#domain/projects/project-role.js';
import { ProjectEntity } from './project.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('project_members')
@Check('project_members_role_check', "role IN ('owner', 'member')")
@Index(['userId'])
export class ProjectMemberEntity implements ProjectMember {
  @PrimaryColumn({ type: 'uuid' })
  @ForeignKey(() => ProjectEntity, { onDelete: 'CASCADE' })
  projectId!: string;

  @PrimaryColumn({ type: 'uuid' })
  @ForeignKey(() => UserEntity, { onDelete: 'CASCADE' })
  userId!: string;

  @Column({ type: 'varchar', length: 20 })
  role!: ProjectRole;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
