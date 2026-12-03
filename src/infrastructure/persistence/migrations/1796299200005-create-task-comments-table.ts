import { Table, type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateTaskCommentsTable1796299200005 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'task_comments',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            primaryKeyConstraintName: 'task_comments_pkey',
            default: 'uuidv7()',
          },
          { name: 'task_id', type: 'uuid' },
          { name: 'author_id', type: 'uuid', isNullable: true },
          { name: 'body', type: 'varchar', length: '5000' },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
          { name: 'updated_at', type: 'timestamptz', default: 'now()' },
        ],
        foreignKeys: [
          {
            name: 'task_comments_task_id_foreign',
            columnNames: ['task_id'],
            referencedTableName: 'tasks',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            name: 'task_comments_author_id_foreign',
            columnNames: ['author_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
          },
        ],
        checks: [{ name: 'task_comments_body_check', expression: "btrim(body) <> ''" }],
        indices: [
          {
            name: 'task_comments_task_id_created_at_index',
            columnNames: ['task_id', 'created_at'],
          },
          { name: 'task_comments_author_id_index', columnNames: ['author_id'] },
        ],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('task_comments');
  }
}
