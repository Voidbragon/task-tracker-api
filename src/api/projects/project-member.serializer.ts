import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { UserSummarySerializer } from '#api/users/user-summary.serializer.js';
import type { ProjectMemberDto } from '#application/projects/project-member.dto.js';
import { ProjectRole } from '#domain/projects/project-role.js';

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
