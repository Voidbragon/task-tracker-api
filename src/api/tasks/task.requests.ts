import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import type {
  CreateTaskData,
  TaskListCriteria,
  UpdateTaskData,
} from '../../application/tasks/task.dto.js';
import { TaskStatus } from '../../domain/tasks/task-status.js';
import { IfPresent, IsCalendarDate, Trim, TrimToNull } from '../common/input-rules.js';

export class ProjectTasksParams {
  @ApiProperty({ format: 'uuid', description: 'Project id' })
  @IsUUID()
  projectId!: string;
}

export class TaskParams {
  @ApiProperty({ format: 'uuid', description: 'Task id' })
  @IsUUID()
  taskId!: string;
}

export class TaskListQuery implements TaskListCriteria {
  @ApiPropertyOptional({
    enum: TaskStatus,
    enumName: 'TaskStatus',
    description: 'Only tasks in this status',
  })
  @IfPresent()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ format: 'uuid', description: 'Only tasks assigned to this user' })
  @IfPresent()
  @IsUUID()
  assigneeId?: string;

  @ApiPropertyOptional({
    format: 'date',
    example: '2027-02-01',
    description: 'Only tasks with a deadline strictly before this date',
  })
  @IfPresent()
  @IsCalendarDate()
  dueBefore?: string;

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

export class CreateTaskRequest implements CreateTaskData {
  @ApiProperty({ example: 'Verify the live load calculation for the main span', maxLength: 200 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 5000 })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description: string | null = null;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    nullable: true,
    description: 'Id of a project member; omit or send `null` to leave the task unassigned',
  })
  @IsOptional()
  @IsUUID()
  assigneeId: string | null = null;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    nullable: true,
    example: '2027-01-15',
    description: 'Deadline as a calendar date, without time or time zone',
  })
  @IsOptional()
  @IsCalendarDate()
  dueDate: string | null = null;
}

export class UpdateTaskRequest implements UpdateTaskData {
  @ApiPropertyOptional({ example: 'Verify the wind load calculation', maxLength: 200 })
  @Trim()
  @IfPresent()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    maxLength: 5000,
    example: 'Recheck the crowd loading case against DBN V.1.2-15.',
    description: 'Send `null` to clear the description',
  })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;

  @ApiPropertyOptional({ enum: TaskStatus, enumName: 'TaskStatus' })
  @IfPresent()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    nullable: true,
    description: 'Id of a project member; send `null` to unassign the task',
  })
  @IsOptional()
  @IsUUID()
  assigneeId?: string | null;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    nullable: true,
    example: '2027-01-15',
    description: 'Send `null` to remove the deadline',
  })
  @IsOptional()
  @IsCalendarDate()
  dueDate?: string | null;
}
