import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import type {
  AttachmentDto,
  AttachmentMetaDataDto,
} from '../../application/attachments/attachment.dto.js';
import { UserSummarySerializer } from '../users/user-summary.serializer.js';

@ApiSchema({ name: 'AttachmentMetaDataResponse' })
export class AttachmentMetaDataSerializer implements AttachmentMetaDataDto {
  @Expose()
  @ApiProperty({ example: 'image/vnd.dwg', description: 'MIME type of the file' })
  contentType!: string;

  @Expose()
  @ApiProperty({ type: 'integer', example: 3904512, description: 'Size of the file in bytes' })
  sizeBytes!: number;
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
  @ApiProperty({ example: 'deck-plate-rev-b.dwg', description: 'Name of the file as uploaded' })
  name!: string;

  @Expose()
  @ApiProperty({
    example: 'deck-plate-rev-b-dwg',
    description: 'URL-safe form of the name; uploads of the same file to a task share it',
  })
  slug!: string;

  @Expose()
  @ApiProperty({
    type: 'integer',
    example: 2,
    description: 'Starts at 1 and grows with every upload of the same file to the task',
  })
  version!: number;

  @Expose()
  @Type(() => AttachmentMetaDataSerializer)
  @ApiProperty({
    type: () => AttachmentMetaDataSerializer,
    description: 'Technical properties of the file',
  })
  metaData!: AttachmentMetaDataSerializer;

  @Expose()
  @ApiProperty({
    format: 'uri',
    example: 'https://files.example.com/tasks/019b.../deck-plate-rev-b.dwg',
    description: 'Short-lived link to download the file; request the list again for a fresh one',
  })
  downloadUrl!: string;

  @Expose()
  @Type(() => UserSummarySerializer)
  @ApiProperty({
    type: UserSummarySerializer,
    nullable: true,
    description: '`null` when the account of the uploader was deleted',
  })
  uploadedBy!: UserSummarySerializer | null;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time', description: 'When the file was uploaded' })
  createdAt!: Date;
}
