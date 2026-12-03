import { ApiProperty } from '@nestjs/swagger';
import type { ProjectMemberDto } from '../../application/projects/project-member.dto.js';
import { ProjectRole } from '../../domain/projects/project-role.js';
import { UserSummaryResponse } from '../users/user-summary.response.js';

export class ProjectMemberResponse implements ProjectMemberDto {
  @ApiProperty({ type: UserSummaryResponse })
  user!: UserSummaryResponse;

  @ApiProperty({ enum: ProjectRole, enumName: 'ProjectRole' })
  role!: ProjectRole;

  @ApiProperty({ type: String, format: 'date-time' })
  joinedAt!: Date;
}
