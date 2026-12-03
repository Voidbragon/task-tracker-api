import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import type { ProjectMemberDto } from '../../application/projects/project-member.dto.js';
import { ProjectRole } from '../../domain/projects/project-role.js';
import { UserSummarySerializer } from '../users/user-summary.serializer.js';

@ApiSchema({ name: 'ProjectMemberResponse' })
export class ProjectMemberSerializer implements ProjectMemberDto {
  @Expose()
  @Type(() => UserSummarySerializer)
  @ApiProperty({ type: UserSummarySerializer })
  user!: UserSummarySerializer;

  @Expose()
  @ApiProperty({ enum: ProjectRole, enumName: 'ProjectRole' })
  role!: ProjectRole;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  joinedAt!: Date;
}
