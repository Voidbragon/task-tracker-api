import { Table, type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateProjectMembersTable1796299200002 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'project_members',
        columns: [
          {
            name: 'project_id',
            type: 'uuid',
            isPrimary: true,
            primaryKeyConstraintName: 'project_members_pkey',
          },
          {
            name: 'user_id',
            type: 'uuid',
            isPrimary: true,
            primaryKeyConstraintName: 'project_members_pkey',
          },
          { name: 'role', type: 'varchar', length: '20' },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
          { name: 'updated_at', type: 'timestamptz', default: 'now()' },
        ],
        foreignKeys: [
          {
            name: 'project_members_project_id_foreign',
            columnNames: ['project_id'],
            referencedTableName: 'projects',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            name: 'project_members_user_id_foreign',
            columnNames: ['user_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
        checks: [{ name: 'project_members_role_check', expression: "role IN ('owner', 'member')" }],
        indices: [{ name: 'project_members_user_id_index', columnNames: ['user_id'] }],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('project_members');
  }
}
