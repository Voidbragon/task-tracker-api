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
import type { Actor } from '../../application/common/actor.js';
import { ErrorCode } from '../../application/common/error-code.js';
import type { ProjectMemberDto } from '../../application/projects/project-member.dto.js';
import { ProjectMemberService } from '../../application/projects/project-member.service.js';
import { CurrentActor } from '../auth/current-actor.decorator.js';
import { Protected } from '../auth/protected.decorator.js';
import { ApiVersionHeader } from '../common/api-version.js';
import { DataResponse } from '../common/envelope.js';
import { ApiData, ApiErrors } from '../common/openapi.js';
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
  constructor(private readonly members: ProjectMemberService) {}

  @Get()
  @ApiOperation({
    summary: 'List the members of a project',
    description: 'Use it to fill an assignee picker. Sorted by the date the member joined.',
  })
  @ApiData(ProjectMemberSerializer, { isArray: true, description: 'All members of the project' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.ProjectNotFound)
  async listProjectMembers(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectMembersParams,
  ): Promise<DataResponse<ProjectMemberDto[]>> {
    const members = await this.members.list(actor, params.projectId);
    return new DataResponse(members);
  }

  @Post()
  @ApiOperation({
    summary: 'Add a user to a project',
    description: 'Finds the user by email. Owners only.',
  })
  @ApiData(ProjectMemberSerializer, { status: HttpStatus.CREATED, description: 'The new member' })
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
  ): Promise<DataResponse<ProjectMemberDto>> {
    const member = await this.members.add(actor, params.projectId, body);
    return new DataResponse(member);
  }

  @Patch(':userId')
  @ApiOperation({ summary: 'Change the role of a project member', description: 'Owners only.' })
  @ApiData(ProjectMemberSerializer, { description: 'The member with the new role' })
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
  ): Promise<DataResponse<ProjectMemberDto>> {
    const member = await this.members.changeRole(actor, params.projectId, params.userId, body);
    return new DataResponse(member);
  }

  @Delete(':userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove a user from a project',
    description:
      'Tasks assigned to the user stay in the project and become unassigned. Owners only; a member may also remove themselves.',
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
