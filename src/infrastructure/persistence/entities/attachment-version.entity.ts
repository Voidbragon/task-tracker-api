import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  ForeignKey,
  Index,
  PrimaryColumn,
  Unique,
} from 'typeorm';
import type {
  AttachmentMetadata,
  AttachmentVersion,
} from '#domain/attachments/attachment-version.js';
import { AttachmentEntity } from './attachment.entity.js';
import { BigIntAsNumber } from './bigint-as-number.transformer.js';
import { UserEntity } from './user.entity.js';

@Entity('attachment_versions')
@Unique(['attachmentId', 'version'])
@Unique(['storageKey'])
@Check('attachment_versions_version_check', 'version > 0')
@Check('attachment_versions_size_bytes_check', 'size_bytes > 0')
@Check('attachment_versions_checksum_sha256_check', "checksum_sha256 ~ '^[0-9a-f]{64}$'")
@Check('attachment_versions_metadata_check', "jsonb_typeof(metadata) = 'object'")
@Index(['uploadedById'])
export class AttachmentVersionEntity implements AttachmentVersion {
  @PrimaryColumn({ type: 'uuid', default: () => 'uuidv7()' })
  id!: string;

  @Column({ type: 'uuid' })
  @ForeignKey(() => AttachmentEntity, { onDelete: 'CASCADE' })
  attachmentId!: string;

  @Column({ type: 'integer' })
  version!: number;

  @Column({ type: 'varchar', length: 255 })
  originalName!: string;

  @Column({ type: 'varchar', length: 255 })
  contentType!: string;

  @Column({ type: 'bigint', transformer: new BigIntAsNumber() })
  sizeBytes!: number;

  @Column({ type: 'char', length: 64 })
  checksumSha256!: string;

  @Column({ type: 'varchar', length: 255 })
  storageKey!: string;

  @Column({ type: 'jsonb', default: {} })
  metadata!: AttachmentMetadata;

  @Column({ type: 'uuid', nullable: true })
  @ForeignKey(() => UserEntity, { onDelete: 'SET NULL' })
  uploadedById!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
