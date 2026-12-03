import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, MaxLength, Min } from 'class-validator';
import { IsJsonObject } from '#api/common/input-rules.js';
import type { AttachmentMetadata } from '#domain/attachments/attachment-version.js';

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

export class AttachmentVersionParams {
  @ApiProperty({ format: 'uuid', description: 'Attachment id' })
  @IsUUID()
  attachmentId!: string;

  @ApiProperty({ type: 'integer', minimum: 1, example: 1, description: 'Version number' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  version!: number;
}

export class UploadAttachmentFields {
  @IsOptional()
  @MaxLength(4000)
  @IsJsonObject()
  metadata?: string;

  parsedMetadata(): AttachmentMetadata {
    return this.metadata === undefined ? {} : JSON.parse(this.metadata);
  }
}

export class UploadAttachmentRequest {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'The file itself, for example a drawing or a calculation',
  })
  file!: unknown;

  @ApiPropertyOptional({
    type: 'string',
    maxLength: 4000,
    example: '{"sheet":"S-04","revision":"B","scale":"1:50"}',
    description:
      'Free-form properties of this version as a JSON object, for example the sheet number or the revision letter',
  })
  metadata?: string;
}
