import { ApiProperty } from '@nestjs/swagger';
import type { ProjectDto } from '../../application/projects/project.dto.js';

export class ProjectResponse implements ProjectDto {
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000101' })
  id!: string;

  @ApiProperty({ example: 'BRIDGE' })
  key!: string;

  @ApiProperty({ example: 'Pedestrian bridge over the Dnipro embankment' })
  name!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Structural design and working drawings for a 120 m steel footbridge.',
  })
  description!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
