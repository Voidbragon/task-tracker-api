import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsJSON, IsOptional, IsUUID, MaxLength, Min, ValidateBy } from 'class-validator';

function IsJsonObject(): PropertyDecorator {
  return ValidateBy({
    name: 'isJsonObject',
    validator: {
      validate: (value: unknown) => {
        if (typeof value !== 'string') {
          return false;
        }
        try {
          const parsed: unknown = JSON.parse(value);
          return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed);
        } catch {
          return false;
        }
      },
      defaultMessage: () => '$property must be a JSON object',
    },
  });
}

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
  @IsJSON()
  @IsJsonObject()
  metadata?: string;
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
