import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsUUID, MaxLength } from 'class-validator';
import type {
  AddProjectMemberData,
  ChangeProjectMemberRoleData,
} from '../../application/projects/project-member.dto.js';
import { ProjectRole } from '../../domain/projects/project-role.js';
import { NormalizeEmail } from '../common/input-rules.js';

export class ProjectMembersParams {
  @ApiProperty({ format: 'uuid', description: 'Project id' })
  @IsUUID()
  projectId!: string;
}

export class ProjectMemberParams {
  @ApiProperty({ format: 'uuid', description: 'Project id' })
  @IsUUID()
  projectId!: string;

  @ApiProperty({ format: 'uuid', description: 'Id of the member user' })
  @IsUUID()
  userId!: string;
}

export class AddProjectMemberRequest implements AddProjectMemberData {
  @ApiProperty({
    format: 'email',
    example: 'taras.melnyk@example.com',
    description: 'Email of an existing user',
  })
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(320)
  email!: string;

  @ApiProperty({ enum: ProjectRole, enumName: 'ProjectRole', example: ProjectRole.Member })
  @IsEnum(ProjectRole)
  role!: ProjectRole;
}

export class ChangeProjectMemberRoleRequest implements ChangeProjectMemberRoleData {
  @ApiProperty({ enum: ProjectRole, enumName: 'ProjectRole', example: ProjectRole.Owner })
  @IsEnum(ProjectRole)
  role!: ProjectRole;
}
