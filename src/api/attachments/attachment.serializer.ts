import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import type {
  AttachmentDto,
  AttachmentVersionDto,
} from '../../application/attachments/attachment.dto.js';
import type { AttachmentMetadata } from '../../domain/attachments/attachment-version.js';
import { UserSummarySerializer } from '../users/user-summary.serializer.js';

@ApiSchema({ name: 'AttachmentVersionResponse' })
export class AttachmentVersionSerializer implements AttachmentVersionDto {
  @Expose()
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000311' })
  id!: string;

  @Expose()
  @ApiProperty({
    type: 'integer',
    example: 2,
    description: 'Starts at 1 and grows by one with every upload to the attachment',
  })
  version!: number;

  @Expose()
  @ApiProperty({
    example: 'deck-plate-rev-b.dwg',
    description: 'Name of the file as it was uploaded',
  })
  originalName!: string;

  @Expose()
  @ApiProperty({ example: 'image/vnd.dwg', description: 'MIME type of the file' })
  contentType!: string;

  @Expose()
  @ApiProperty({ type: 'integer', example: 3904512, description: 'Size of the file in bytes' })
  sizeBytes!: number;

  @Expose()
  @ApiProperty({
    example: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    description: 'SHA-256 of the file, hex; equal checksums mean equal files',
  })
  checksumSha256!: string;

  @Expose()
  @Transform(({ obj }: { obj: AttachmentVersionDto }) => obj.metadata)
  @ApiProperty({
    type: 'object',
    additionalProperties: true,
    example: { sheet: 'S-04', revision: 'B' },
    description: 'Free-form properties sent with the upload; `{}` when none were sent',
  })
  metadata!: AttachmentMetadata;

  @Expose()
  @Type(() => UserSummarySerializer)
  @ApiProperty({
    type: UserSummarySerializer,
    nullable: true,
    description: '`null` when the account of the uploader was deleted',
  })
  uploadedBy!: UserSummarySerializer | null;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time', description: 'When the version was uploaded' })
  createdAt!: Date;
}

@ApiSchema({ name: 'AttachmentResponse' })
export class AttachmentSerializer implements AttachmentDto {
  @Expose()
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000301' })
  id!: string;

  @Expose()
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000201' })
  taskId!: string;

  @Expose()
  @ApiProperty({
    example: 'deck-plate-rev-b.dwg',
    description: 'Name of the attachment, taken from its first upload',
  })
  name!: string;

  @Expose()
  @Type(() => AttachmentVersionSerializer)
  @ApiProperty({ type: () => AttachmentVersionSerializer, description: 'The newest version' })
  latestVersion!: AttachmentVersionSerializer;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time', description: 'When the first version came' })
  createdAt!: Date;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time', description: 'When the newest version came' })
  updatedAt!: Date;
}
