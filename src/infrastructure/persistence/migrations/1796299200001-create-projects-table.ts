import { Table, type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateProjectsTable1796299200001 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'projects',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            primaryKeyConstraintName: 'projects_pkey',
            default: 'uuidv7()',
          },
          { name: 'key', type: 'varchar', length: '10' },
          { name: 'name', type: 'varchar', length: '200' },
          { name: 'description', type: 'varchar', length: '5000', isNullable: true },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
          { name: 'updated_at', type: 'timestamptz', default: 'now()' },
        ],
        uniques: [{ name: 'projects_key_unique', columnNames: ['key'] }],
        checks: [
          { name: 'projects_key_check', expression: "key ~ '^[A-Z][A-Z0-9]{1,9}$'" },
        ],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('projects');
  }
}
