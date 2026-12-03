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
  Query,
} from '@nestjs/common';
import { ApiNoContentResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Actor } from '../../application/common/actor.js';
import { ErrorCode } from '../../application/common/error-code.js';
import type { Page } from '../../application/common/pagination.js';
import { AbstractProjectService } from '../../application/projects/abstract-project.service.js';
import type { ProjectDto } from '../../application/projects/project.dto.js';
import { CurrentActor } from '../auth/current-actor.decorator.js';
import { Protected } from '../auth/protected.decorator.js';
import { ApiVersionHeader } from '../common/api-version.js';
import { ApiErrors } from '../common/openapi.js';
import { Serialize, SerializePage } from '../common/serialize.decorator.js';
import {
  CreateProjectRequest,
  ProjectListQuery,
  ProjectParams,
  UpdateProjectRequest,
} from './project.requests.js';
import { ProjectSerializer } from './project.serializer.js';

@ApiTags('Projects')
@Protected()
@ApiVersionHeader()
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: AbstractProjectService) {}

  @Get()
  @ApiOperation({
    summary: 'List the projects of the current user',
    description: 'Returns the projects the current user is a member of, sorted by name.',
  })
  @SerializePage(ProjectSerializer, 'A page of projects')
  @ApiErrors(ErrorCode.ValidationFailed)
  async listProjects(
    @CurrentActor() actor: Actor,
    @Query() query: ProjectListQuery,
  ): Promise<Page<ProjectDto>> {
    return this.projects.list(actor, query);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a project',
    description: 'The current user becomes the first owner of the new project.',
  })
  @Serialize(ProjectSerializer, { status: HttpStatus.CREATED, description: 'The created project' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.ProjectKeyTaken)
  async createProject(
    @CurrentActor() actor: Actor,
    @Body() body: CreateProjectRequest,
  ): Promise<ProjectDto> {
    return this.projects.create(actor, body);
  }

  @Get(':projectId')
  @ApiOperation({
    summary: 'Get a project',
    description: 'Any member of the project may read it.',
  })
  @Serialize(ProjectSerializer, { description: 'The project' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.ProjectNotFound)
  async getProject(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectParams,
  ): Promise<ProjectDto> {
    return this.projects.get(actor, params.projectId);
  }

  @Patch(':projectId')
  @ApiOperation({
    summary: 'Update a project',
    description: 'Partial update: only the fields present in the body change. Owners only.',
  })
  @Serialize(ProjectSerializer, { description: 'The updated project' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.Forbidden, ErrorCode.ProjectNotFound)
  async updateProject(
    @CurrentActor() actor: Actor,
    @Param() params: ProjectParams,
    @Body() body: UpdateProjectRequest,
  ): Promise<ProjectDto> {
    return this.projects.update(actor, params.projectId, body);
  }

  @Delete(':projectId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a project',
    description: 'Deletes the project with its tasks, attachments and comments. Owners only.',
  })
  @ApiNoContentResponse({ description: 'The project is deleted' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.Forbidden, ErrorCode.ProjectNotFound)
  async deleteProject(@CurrentActor() actor: Actor, @Param() params: ProjectParams): Promise<void> {
    await this.projects.delete(actor, params.projectId);
  }
}
