import { ApiProperty } from '@nestjs/swagger';
import type { AttachmentDto } from '../../application/attachments/attachment.dto.js';
import { UserSummaryResponse } from '../users/user-summary.response.js';

export class AttachmentResponse implements AttachmentDto {
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000301' })
  id!: string;

  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000201' })
  taskId!: string;

  @ApiProperty({ example: 'deck-plate-rev-b.dwg', description: 'Name of the file as uploaded' })
  fileName!: string;

  @ApiProperty({ example: 'image/vnd.dwg', description: 'MIME type of the file' })
  contentType!: string;

  @ApiProperty({ example: 3904512 })
  sizeBytes!: number;

  @ApiProperty({
    format: 'uri',
    example: 'https://files.example.com/tasks/019b.../deck-plate-rev-b.dwg',
    description: 'Short-lived link to download the file; request the list again for a fresh one',
  })
  downloadUrl!: string;

  @ApiProperty({
    type: UserSummaryResponse,
    nullable: true,
    description: '`null` when the account of the uploader was deleted',
  })
  uploadedBy!: UserSummaryResponse | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;
}
