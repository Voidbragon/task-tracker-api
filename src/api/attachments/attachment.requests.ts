import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class TaskAttachmentsParams {
  @ApiProperty({ format: 'uuid', description: 'Task id' })
  @IsUUID()
  taskId!: string;
}

export class AttachmentParams {
  @ApiProperty({ format: 'uuid', description: 'Attachment id' })
  @IsUUID()
  attachmentId!: string;
}

export class UploadAttachmentRequest {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'The file itself, for example a drawing or a calculation',
  })
  file!: unknown;
}
