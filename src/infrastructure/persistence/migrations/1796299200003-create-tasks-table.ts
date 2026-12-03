import { Table, type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateTasksTable1796299200003 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'tasks',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            primaryKeyConstraintName: 'tasks_pkey',
            default: 'uuidv7()',
          },
          { name: 'project_id', type: 'uuid' },
          { name: 'title', type: 'varchar', length: '200' },
          { name: 'description', type: 'varchar', length: '5000', isNullable: true },
          { name: 'status', type: 'varchar', length: '20', default: "'todo'" },
          { name: 'assignee_id', type: 'uuid', isNullable: true },
          { name: 'created_by_id', type: 'uuid', isNullable: true },
          { name: 'due_date', type: 'date', isNullable: true },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
          { name: 'updated_at', type: 'timestamptz', default: 'now()' },
        ],
        foreignKeys: [
          {
            name: 'tasks_project_id_foreign',
            columnNames: ['project_id'],
            referencedTableName: 'projects',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            name: 'tasks_project_id_assignee_id_foreign',
            columnNames: ['project_id', 'assignee_id'],
            referencedTableName: 'project_members',
            referencedColumnNames: ['project_id', 'user_id'],
            onDelete: 'SET NULL (assignee_id)',
          },
          {
            name: 'tasks_created_by_id_foreign',
            columnNames: ['created_by_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
          },
        ],
        checks: [
          {
            name: 'tasks_status_check',
            expression: "status IN ('todo', 'in_progress', 'in_review', 'done')",
          },
        ],
        indices: [
          {
            name: 'tasks_project_id_due_date_id_index',
            columnNames: ['project_id', 'due_date', 'id'],
          },
          {
            name: 'tasks_project_id_status_due_date_index',
            columnNames: ['project_id', 'status', 'due_date'],
          },
          {
            name: 'tasks_project_id_assignee_id_index',
            columnNames: ['project_id', 'assignee_id'],
          },
          { name: 'tasks_created_by_id_index', columnNames: ['created_by_id'] },
        ],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('tasks');
  }
}
