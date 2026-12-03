import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import type { Project } from '../../../domain/projects/project.js';

@Entity({ name: 'projects' })
@Unique('projects_key_unique', ['key'])
@Check('projects_key_check', "key ~ '^[A-Z][A-Z0-9]{1,9}$'")
export class ProjectEntity implements Project {
  @PrimaryColumn({
    name: 'id',
    type: 'uuid',
    default: () => 'uuidv7()',
    primaryKeyConstraintName: 'projects_pkey',
  })
  id!: string;

  @Column({ name: 'key', type: 'varchar', length: 10 })
  key!: string;

  @Column({ name: 'name', type: 'varchar', length: 200 })
  name!: string;

  @Column({ name: 'description', type: 'varchar', length: 5000, nullable: true })
  description!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
