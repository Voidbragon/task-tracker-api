import { Table, type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateAttachmentVersionsTable1796299200006 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'attachment_versions',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            primaryKeyConstraintName: 'attachment_versions_pkey',
            default: 'uuidv7()',
          },
          { name: 'attachment_id', type: 'uuid' },
          { name: 'version', type: 'integer' },
          { name: 'original_name', type: 'varchar', length: '255' },
          { name: 'content_type', type: 'varchar', length: '255' },
          { name: 'size_bytes', type: 'bigint' },
          { name: 'checksum_sha256', type: 'char', length: '64' },
          { name: 'storage_key', type: 'varchar', length: '255' },
          { name: 'metadata', type: 'jsonb', default: "'{}'" },
          { name: 'uploaded_by_id', type: 'uuid', isNullable: true },
          { name: 'created_at', type: 'timestamptz', default: 'now()' },
        ],
        foreignKeys: [
          {
            name: 'attachment_versions_attachment_id_foreign',
            columnNames: ['attachment_id'],
            referencedTableName: 'task_attachments',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            name: 'attachment_versions_uploaded_by_id_foreign',
            columnNames: ['uploaded_by_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
          },
        ],
        uniques: [
          {
            name: 'attachment_versions_attachment_id_version_unique',
            columnNames: ['attachment_id', 'version'],
          },
          {
            name: 'attachment_versions_storage_key_unique',
            columnNames: ['storage_key'],
          },
        ],
        checks: [
          { name: 'attachment_versions_version_check', expression: 'version > 0' },
          { name: 'attachment_versions_size_bytes_check', expression: 'size_bytes > 0' },
          {
            name: 'attachment_versions_checksum_sha256_check',
            expression: "checksum_sha256 ~ '^[0-9a-f]{64}$'",
          },
          {
            name: 'attachment_versions_metadata_check',
            expression: "jsonb_typeof(metadata) = 'object'",
          },
        ],
        indices: [
          {
            name: 'attachment_versions_uploaded_by_id_index',
            columnNames: ['uploaded_by_id'],
          },
        ],
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('attachment_versions');
  }
}
