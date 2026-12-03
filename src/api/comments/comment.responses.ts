import { ApiProperty } from '@nestjs/swagger';
import type { CommentDto } from '../../application/comments/comment.dto.js';
import { UserSummaryResponse } from '../users/user-summary.response.js';

export class CommentResponse implements CommentDto {
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000401' })
  id!: string;

  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000201' })
  taskId!: string;

  @ApiProperty({ example: 'Please add the dynamic check for pedestrian-induced vibration.' })
  body!: string;

  @ApiProperty({
    type: UserSummaryResponse,
    nullable: true,
    description: '`null` when the account of the author was deleted',
  })
  author!: UserSummaryResponse | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'Differs from `createdAt` once the comment was edited',
  })
  updatedAt!: Date;
}
