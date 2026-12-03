import { Table, type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateUsersTable1796299200000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            primaryKeyConstraintName: 'users_pkey',
            default: 'uuidv7()',
          },
          { name: 'email', type: 'varchar', length: '320' },
          { name: 'full_name', type: 'varchar', length: '200' },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
          { name: 'updated_at', type: 'timestamptz', default: 'now()' },
        ],
        uniques: [{ name: 'users_email_unique', columnNames: ['email'] }],
        checks: [
          { name: 'users_email_check', expression: "email = lower(email)" },
        ],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('users');
  }
}
