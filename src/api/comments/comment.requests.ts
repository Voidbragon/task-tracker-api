import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';
import type {
  CreateCommentData,
  UpdateCommentData,
} from '../../application/comments/comment.dto.js';
import { Trim } from '../common/input-rules.js';

export class TaskCommentsParams {
  @ApiProperty({ format: 'uuid', description: 'Task id' })
  @IsUUID()
  taskId!: string;
}

export class CommentParams {
  @ApiProperty({ format: 'uuid', description: 'Comment id' })
  @IsUUID()
  commentId!: string;
}

export class CommentListQuery {
  @ApiPropertyOptional({
    type: 'integer',
    default: 1,
    minimum: 1,
    maximum: 100000,
    description: 'Page to return, starting at 1',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  page: number = 1;

  @ApiPropertyOptional({
    type: 'integer',
    default: 20,
    minimum: 1,
    maximum: 100,
    description: 'Number of items per page',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  perPage: number = 20;
}

export class CreateCommentRequest implements CreateCommentData {
  @ApiProperty({
    example: 'Please add the dynamic check for pedestrian-induced vibration.',
    maxLength: 5000,
  })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  body!: string;
}

export class UpdateCommentRequest implements UpdateCommentData {
  @ApiProperty({ example: 'Dynamic check added, see sheet 6.', maxLength: 5000 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  body!: string;
}
