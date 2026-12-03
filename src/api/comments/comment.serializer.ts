import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import type { CommentDto } from '../../application/comments/comment.dto.js';
import { UserSummarySerializer } from '../users/user-summary.serializer.js';

@ApiSchema({ name: 'CommentResponse' })
export class CommentSerializer implements CommentDto {
  @Expose()
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000401' })
  id!: string;

  @Expose()
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000201' })
  taskId!: string;

  @Expose()
  @ApiProperty({ example: 'Please add the dynamic check for pedestrian-induced vibration.' })
  body!: string;

  @Expose()
  @Type(() => UserSummarySerializer)
  @ApiProperty({
    type: UserSummarySerializer,
    nullable: true,
    description: '`null` when the account of the author was deleted',
  })
  author!: UserSummarySerializer | null;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @Expose()
  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'Differs from `createdAt` once the comment was edited',
  })
  updatedAt!: Date;
}
