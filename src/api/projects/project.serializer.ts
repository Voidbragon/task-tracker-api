import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import type { ProjectDto } from '../../application/projects/project.dto.js';

@ApiSchema({ name: 'ProjectResponse' })
export class ProjectSerializer implements ProjectDto {
  @Expose()
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000101' })
  id!: string;

  @Expose()
  @ApiProperty({ example: 'BRIDGE' })
  key!: string;

  @Expose()
  @ApiProperty({ example: 'Pedestrian bridge over the Dnipro embankment' })
  name!: string;

  @Expose()
  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Structural design and working drawings for a 120 m steel footbridge.',
  })
  description!: string | null;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
