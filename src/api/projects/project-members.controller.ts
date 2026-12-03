import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiNoContentResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentActor } from '#api/auth/current-actor.decorator.js';
import { Protected } from '#api/auth/protected.decorator.js';
import { ApiVersionHeader } from '#api/common/api-version.js';
import { ApiErrors } from '#api/common/openapi.js';
import { Serialize } from '#api/common/serialize.decorator.js';
import type { Actor } from '#application/common/actor.js';
import { ErrorCode } from '#application/common/error-code.js';
import { AbstractProjectMemberService } from '#application/projects/abstract-project-member.service.js';
import type { ProjectMemberDto } from '#application/projects/project-member.dto.js';
import {
  AddProjectMemberRequest,
  ChangeProjectMemberRoleRequest,
  ProjectMemberParams,
  ProjectMembersParams,
} from './project-member.requests.js';
import { ProjectMemberSerializer } from './project-member.serializer.js';

@ApiTags('Project members')
@Protected()
@ApiVersionHeader()
@Controller('projects/:projectId/members')
export class ProjectMembersController {
  constructor(private readonly members: AbstractProjectMemberService) {}

  @Get()
  @ApiOperation({
    summary: 'List the members of a project',
    description: 'Use it to fill an assignee picker. Sorted by the date the member joined.',
  })
  @Serialize(ProjectMemberSerializer, { isArray: true, description: 'All members of the project' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.ProjectNotFound)
  async listProjectMembers(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectMembersParams,
  ): Promise<ProjectMemberDto[]> {
    return this.members.list(actor, params.projectId);
  }

  @Post()
  @ApiOperation({
    summary: 'Add a user to a project',
    description: 'Finds the user by email. Owners only.',
  })
  @Serialize(ProjectMemberSerializer, { status: HttpStatus.CREATED, description: 'The new member' })
  @ApiErrors(
    ErrorCode.ValidationFailed,
    ErrorCode.Forbidden,
    ErrorCode.ProjectNotFound,
    ErrorCode.UserNotFound,
    ErrorCode.ProjectMemberExists,
  )
  async addProjectMember(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectMembersParams,
    @Body() body: AddProjectMemberRequest,
  ): Promise<ProjectMemberDto> {
    return this.members.add(actor, params.projectId, body);
  }

  @Patch(':userId')
  @ApiOperation({ summary: 'Change the role of a project member', description: 'Owners only.' })
  @Serialize(ProjectMemberSerializer, { description: 'The member with the new role' })
  @ApiErrors(
    ErrorCode.ValidationFailed,
    ErrorCode.Forbidden,
    ErrorCode.ProjectNotFound,
    ErrorCode.ProjectMemberNotFound,
    ErrorCode.LastProjectOwner,
  )
  async changeProjectMemberRole(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectMemberParams,
    @Body() body: ChangeProjectMemberRoleRequest,
  ): Promise<ProjectMemberDto> {
    return this.members.changeRole(actor, params.projectId, params.userId, body);
  }

  @Delete(':userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove a user from a project',
    description: [
      'Tasks assigned to the user stay in the project and become unassigned.',
      'Owners only; a member may also remove themselves.',
    ].join(' '),
  })
  @ApiNoContentResponse({ description: 'The user is no longer a member' })
  @ApiErrors(
    ErrorCode.ValidationFailed,
    ErrorCode.Forbidden,
    ErrorCode.ProjectNotFound,
    ErrorCode.ProjectMemberNotFound,
    ErrorCode.LastProjectOwner,
  )
  async removeProjectMember(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectMemberParams,
  ): Promise<void> {
    await this.members.remove(actor, params.projectId, params.userId);
  }
}
