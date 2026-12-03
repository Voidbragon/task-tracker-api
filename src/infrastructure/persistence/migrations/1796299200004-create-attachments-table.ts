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
          { name: 'name', type: 'varchar', length: '255' },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
          { name: 'updated_at', type: 'timestamptz', default: 'now()' },
        ],
        foreignKeys: [
          {
            name: 'task_attachments_task_id_foreign',
            columnNames: ['task_id'],
            referencedTableName: 'tasks',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
        indices: [
          {
            name: 'task_attachments_task_id_created_at_index',
            columnNames: ['task_id', 'created_at'],
          },
        ],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('task_attachments');
  }
}
