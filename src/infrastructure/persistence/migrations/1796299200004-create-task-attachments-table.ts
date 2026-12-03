import { Table, type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateTaskAttachmentsTable1796299200004 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'task_attachments',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            primaryKeyConstraintName: 'task_attachments_pkey',
            default: 'uuidv7()',
          },
          { name: 'task_id', type: 'uuid' },
          { name: 'uploaded_by_id', type: 'uuid', isNullable: true },
          { name: 'name', type: 'varchar', length: '255' },
          { name: 'slug', type: 'varchar', length: '255' },
          { name: 'version', type: 'integer', default: 1 },
          { name: 'meta_data', type: 'jsonb', default: "'{}'" },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
        ],
        foreignKeys: [
          {
            name: 'task_attachments_task_id_foreign',
            columnNames: ['task_id'],
            referencedTableName: 'tasks',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            name: 'task_attachments_uploaded_by_id_foreign',
            columnNames: ['uploaded_by_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
          },
        ],
        uniques: [
          {
            name: 'task_attachments_task_id_slug_version_unique',
            columnNames: ['task_id', 'slug', 'version'],
          },
        ],
        checks: [{ name: 'task_attachments_version_check', expression: 'version > 0' }],
        indices: [
          {
            name: 'task_attachments_task_id_created_at_index',
            columnNames: ['task_id', 'created_at'],
          },
          { name: 'task_attachments_uploaded_by_id_index', columnNames: ['uploaded_by_id'] },
        ],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('task_attachments');
  }
}
