import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import type {
  CreateProjectData,
  UpdateProjectData,
} from '../../application/projects/project.dto.js';
import { IfPresent, Trim, TrimToNull } from '../common/input-rules.js';

export class ProjectParams {
  @ApiProperty({ format: 'uuid', description: 'Project id' })
  @IsUUID()
  projectId!: string;
}

export class ProjectListQuery {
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

export class CreateProjectRequest implements CreateProjectData {
  @ApiProperty({
    example: 'BRIDGE',
    pattern: '^[A-Z][A-Z0-9]{1,9}$',
    description:
      'Unique short key: 2-10 upper-case Latin letters or digits, starting with a letter. Cannot be changed later.',
  })
  @Trim()
  @Matches(/^[A-Z][A-Z0-9]{1,9}$/, {
    message: 'key must be 2-10 upper-case Latin letters or digits and start with a letter',
  })
  key!: string;

  @ApiProperty({ example: 'Pedestrian bridge over the Dnipro embankment', maxLength: 200 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    maxLength: 5000,
    example: 'Structural design and working drawings for a 120 m steel footbridge.',
  })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description: string | null = null;
}

export class UpdateProjectRequest implements UpdateProjectData {
  @ApiPropertyOptional({ example: 'Pedestrian bridge, phase 2', maxLength: 200 })
  @Trim()
  @IfPresent()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name?: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    maxLength: 5000,
    example: 'Working drawings for the approach spans.',
    description: 'Send `null` to clear the description',
  })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;
}
