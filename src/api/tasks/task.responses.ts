import { ApiProperty } from '@nestjs/swagger';
import type { TaskDto } from '../../application/tasks/task.dto.js';
import { TaskStatus } from '../../domain/tasks/task-status.js';
import { UserSummaryResponse } from '../users/user-summary.response.js';

export class TaskResponse implements TaskDto {
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000201' })
  id!: string;

  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000101' })
  projectId!: string;

  @ApiProperty({ example: 'Verify the live load calculation for the main span' })
  title!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Recheck the crowd loading case against DBN V.1.2-15.',
  })
  description!: string | null;

  @ApiProperty({ enum: TaskStatus, enumName: 'TaskStatus', example: TaskStatus.InProgress })
  status!: TaskStatus;

  @ApiProperty({
    type: UserSummaryResponse,
    nullable: true,
    description: '`null` while the task is unassigned',
  })
  assignee!: UserSummaryResponse | null;

  @ApiProperty({
    type: UserSummaryResponse,
    nullable: true,
    description: '`null` when the account of the creator was deleted',
  })
  createdBy!: UserSummaryResponse | null;

  @ApiProperty({
    type: String,
    format: 'date',
    nullable: true,
    example: '2027-01-15',
    description: 'Deadline as a calendar date; `null` when the task has none',
  })
  dueDate!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
