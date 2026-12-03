import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  ForeignKey,
  Index,
  PrimaryColumn,
  Unique,
  type ValueTransformer,
} from 'typeorm';
import type {
  AttachmentMetadata,
  AttachmentVersion,
} from '../../../domain/attachments/attachment-version.js';
import { TaskAttachmentEntity } from './task-attachment.entity.js';
import { UserEntity } from './user.entity.js';

class BigIntAsNumber implements ValueTransformer {
  to(value: number): number {
    return value;
  }

  from(value: string): number {
    return Number(value);
  }
}

@Entity({ name: 'attachment_versions' })
@Unique('attachment_versions_attachment_id_version_unique', ['attachmentId', 'version'])
@Unique('attachment_versions_storage_key_unique', ['storageKey'])
@Check('attachment_versions_version_check', 'version > 0')
@Check('attachment_versions_size_bytes_check', 'size_bytes > 0')
@Check('attachment_versions_checksum_sha256_check', "checksum_sha256 ~ '^[0-9a-f]{64}$'")
@Check('attachment_versions_metadata_check', "jsonb_typeof(metadata) = 'object'")
@Index('attachment_versions_uploaded_by_id_index', ['uploadedById'])
export class AttachmentVersionEntity implements AttachmentVersion {
  @PrimaryColumn({
    name: 'id',
    type: 'uuid',
    default: () => 'uuidv7()',
    primaryKeyConstraintName: 'attachment_versions_pkey',
  })
  id!: string;

  @Column({ name: 'attachment_id', type: 'uuid' })
  @ForeignKey(() => TaskAttachmentEntity, {
    name: 'attachment_versions_attachment_id_foreign',
    onDelete: 'CASCADE',
  })
  attachmentId!: string;

  @Column({ name: 'version', type: 'integer' })
  version!: number;

  @Column({ name: 'original_name', type: 'varchar', length: 255 })
  originalName!: string;

  @Column({ name: 'content_type', type: 'varchar', length: 255 })
  contentType!: string;

  @Column({ name: 'size_bytes', type: 'bigint', transformer: new BigIntAsNumber() })
  sizeBytes!: number;

  @Column({ name: 'checksum_sha256', type: 'char', length: 64 })
  checksumSha256!: string;

  @Column({ name: 'storage_key', type: 'varchar', length: 255 })
  storageKey!: string;

  @Column({ name: 'metadata', type: 'jsonb', default: {} })
  metadata!: AttachmentMetadata;

  @Column({ name: 'uploaded_by_id', type: 'uuid', nullable: true })
  @ForeignKey(() => UserEntity, {
    name: 'attachment_versions_uploaded_by_id_foreign',
    onDelete: 'SET NULL',
  })
  uploadedById!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
