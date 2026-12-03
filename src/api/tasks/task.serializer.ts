import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import type { TaskDto } from '../../application/tasks/task.dto.js';
import { TaskStatus } from '../../domain/tasks/task-status.js';
import { UserSummarySerializer } from '../users/user-summary.serializer.js';

@ApiSchema({ name: 'TaskResponse' })
export class TaskSerializer implements TaskDto {
  @Expose()
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000201' })
  id!: string;

  @Expose()
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000101' })
  projectId!: string;

  @Expose()
  @ApiProperty({ example: 'Verify the live load calculation for the main span' })
  title!: string;

  @Expose()
  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Recheck the crowd loading case against DBN V.1.2-15.',
  })
  description!: string | null;

  @Expose()
  @ApiProperty({ enum: TaskStatus, enumName: 'TaskStatus', example: TaskStatus.InProgress })
  status!: TaskStatus;

  @Expose()
  @Type(() => UserSummarySerializer)
  @ApiProperty({
    type: UserSummarySerializer,
    nullable: true,
    description: '`null` while the task is unassigned',
  })
  assignee!: UserSummarySerializer | null;

  @Expose()
  @Type(() => UserSummarySerializer)
  @ApiProperty({
    type: UserSummarySerializer,
    nullable: true,
    description: '`null` when the account of the creator was deleted',
  })
  createdBy!: UserSummarySerializer | null;

  @Expose()
  @ApiProperty({
    type: String,
    format: 'date',
    nullable: true,
    example: '2027-01-15',
    description: 'Deadline as a calendar date; `null` when the task has none',
  })
  dueDate!: string | null;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
