import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import type {
  AttachmentDto,
  AttachmentVersionDto,
  UploadedFileData,
} from '../../application/attachments/attachment.dto.js';
import { AttachmentService } from '../../application/attachments/attachment.service.js';
import type { Actor } from '../../application/common/actor.js';
import { ErrorCode } from '../../application/common/error-code.js';
import { CurrentActor } from '../auth/current-actor.decorator.js';
import { Protected } from '../auth/protected.decorator.js';
import { ApiVersionHeader } from '../common/api-version.js';
import { DataResponse } from '../common/envelope.js';
import { ApiData, ApiErrors } from '../common/openapi.js';
import { AttachmentFilePipe } from './attachment-file.pipe.js';
import { AttachmentUploadInterceptor } from './attachment-upload.interceptor.js';
import {
  AttachmentParams,
  AttachmentVersionParams,
  TaskAttachmentsParams,
  UploadAttachmentFields,
  UploadAttachmentRequest,
} from './attachment.requests.js';
import { AttachmentSerializer, AttachmentVersionSerializer } from './attachment.serializer.js';

@ApiTags('Attachments')
@Protected()
@ApiVersionHeader()
@Controller()
export class AttachmentsController {
  constructor(private readonly attachments: AttachmentService) {}

  @Get('tasks/:taskId/attachments')
  @ApiOperation({
    summary: 'List the files attached to a task',
    description:
      'Each attachment comes with its newest version. Sorted by the first upload, oldest first.',
  })
  @ApiData(AttachmentSerializer, { isArray: true, description: 'All attachments of the task' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound)
  async listAttachments(
    @CurrentActor() actor: Actor,
    @Param() params: TaskAttachmentsParams,
  ): Promise<DataResponse<AttachmentDto[]>> {
    const attachments = await this.attachments.list(actor, params.taskId);
    return new DataResponse(attachments);
  }

  @Post('tasks/:taskId/attachments')
  @UseInterceptors(AttachmentUploadInterceptor)
  @ApiOperation({
    summary: 'Attach a new file to a task',
    description:
      'Creates an attachment with the file as its version 1. Send `multipart/form-data` with the file in the `file` field and, optionally, a JSON object in `metadata`. The file must not be empty, its name is at most 255 characters, and the size limit is 25 MB unless the deployment sets another one. To replace a file with a newer revision, upload it to `POST /attachments/{attachmentId}/versions` instead.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadAttachmentRequest })
  @ApiData(AttachmentSerializer, { status: HttpStatus.CREATED, description: 'The new attachment' })
  @ApiErrors(
    ErrorCode.BadRequest,
    ErrorCode.ValidationFailed,
    ErrorCode.TaskNotFound,
    ErrorCode.FileTooLarge,
  )
  async uploadAttachment(
    @CurrentActor() actor: Actor,
    @Param() params: TaskAttachmentsParams,
    @UploadedFile(AttachmentFilePipe) file: Express.Multer.File,
    @Body() body: UploadAttachmentFields,
  ): Promise<DataResponse<AttachmentDto>> {
    const attachment = await this.attachments.upload(
      actor,
      params.taskId,
      this.uploaded(file, body),
    );
    return new DataResponse(attachment);
  }

  @Get('attachments/:attachmentId/versions')
  @ApiOperation({
    summary: 'List the versions of an attachment',
    description: 'Newest version first.',
  })
  @ApiData(AttachmentVersionSerializer, { isArray: true, description: 'Every version' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.AttachmentNotFound)
  async listVersions(
    @CurrentActor() actor: Actor,
    @Param() params: AttachmentParams,
  ): Promise<DataResponse<AttachmentVersionDto[]>> {
    const versions = await this.attachments.listVersions(actor, params.attachmentId);
    return new DataResponse(versions);
  }

  @Post('attachments/:attachmentId/versions')
  @UseInterceptors(AttachmentUploadInterceptor)
  @ApiOperation({
    summary: 'Upload a new version of an attachment',
    description:
      'Same form and limits as attaching a file. Earlier versions stay available for download.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadAttachmentRequest })
  @ApiData(AttachmentVersionSerializer, {
    status: HttpStatus.CREATED,
    description: 'The new version',
  })
  @ApiErrors(
    ErrorCode.BadRequest,
    ErrorCode.ValidationFailed,
    ErrorCode.AttachmentNotFound,
    ErrorCode.FileTooLarge,
  )
  async uploadVersion(
    @CurrentActor() actor: Actor,
    @Param() params: AttachmentParams,
    @UploadedFile(AttachmentFilePipe) file: Express.Multer.File,
    @Body() body: UploadAttachmentFields,
  ): Promise<DataResponse<AttachmentVersionDto>> {
    const version = await this.attachments.uploadVersion(
      actor,
      params.attachmentId,
      this.uploaded(file, body),
    );
    return new DataResponse(version);
  }

  @Get('attachments/:attachmentId/versions/:version/content')
  @ApiOperation({
    summary: 'Download a version of an attachment',
    description: 'Answers the bytes of the file with its original name and content type.',
  })
  @ApiProduces('application/octet-stream')
  @ApiOkResponse({ description: 'The file', schema: { type: 'string', format: 'binary' } })
  @ApiErrors(
    ErrorCode.ValidationFailed,
    ErrorCode.AttachmentNotFound,
    ErrorCode.AttachmentVersionNotFound,
  )
  async downloadVersion(
    @CurrentActor() actor: Actor,
    @Param() params: AttachmentVersionParams,
  ): Promise<StreamableFile> {
    const content = await this.attachments.download(actor, params.attachmentId, params.version);
    return new StreamableFile(content.stream, {
      type: content.contentType,
      length: content.sizeBytes,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(content.fileName)}`,
    });
  }

  @Delete('attachments/:attachmentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete an attachment',
    description: 'Deletes every version and its file. Any project member may do it.',
  })
  @ApiNoContentResponse({ description: 'The attachment is deleted' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.AttachmentNotFound)
  async deleteAttachment(
    @CurrentActor() actor: Actor,
    @Param() params: AttachmentParams,
  ): Promise<void> {
    await this.attachments.delete(actor, params.attachmentId);
  }

  private uploaded(file: Express.Multer.File, body: UploadAttachmentFields): UploadedFileData {
    return {
      name: file.originalname,
      contentType: file.mimetype,
      sizeBytes: file.size,
      stagedPath: file.path,
      metadata: body.metadata === undefined ? {} : JSON.parse(body.metadata),
    };
  }
}
