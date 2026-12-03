import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiNoContentResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AttachmentService } from '../../application/attachments/attachment.service.js';
import type { Actor } from '../../application/common/actor.js';
import { ErrorCode } from '../../application/common/error-code.js';
import type { AttachmentDto } from '../../application/attachments/attachment.dto.js';
import { CurrentActor } from '../auth/current-actor.decorator.js';
import { Protected } from '../auth/protected.decorator.js';
import { ApiVersionHeader } from '../common/api-version.js';
import { DataResponse } from '../common/envelope.js';
import { ApiData, ApiErrors } from '../common/openapi.js';
import { AttachmentUploadInterceptor } from './attachment-upload.interceptor.js';
import { AttachmentFilePipe } from './attachment-file.pipe.js';
import {
  AttachmentParams,
  TaskAttachmentsParams,
  UploadAttachmentRequest,
} from './attachment.requests.js';
import { AttachmentSerializer } from './attachment.serializer.js';

@ApiTags('Attachments')
@Protected()
@ApiVersionHeader()
@Controller()
export class AttachmentsController {
  constructor(private readonly attachments: AttachmentService) {}

  @Get('tasks/:taskId/attachments')
  @ApiOperation({
    summary: 'List the files attached to a task',
    description: 'Sorted by upload time, oldest first.',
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
    summary: 'Attach a file to a task',
    description:
      'Send the file as `multipart/form-data` in the `file` field, one file per request. The file must not be empty, its name is at most 255 characters, and the size limit is 25 MB unless the deployment sets another one. Uploading a file with the name of an existing attachment keeps the old one and adds the new file as its next `version`.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadAttachmentRequest })
  @ApiData(AttachmentSerializer, {
    status: HttpStatus.CREATED,
    description: 'Metadata of the stored file',
  })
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
  ): Promise<DataResponse<AttachmentDto>> {
    const attachment = await this.attachments.upload(actor, params.taskId, {
      name: file.originalname,
      contentType: file.mimetype,
      sizeBytes: file.size,
      stagedPath: file.path,
    });
    return new DataResponse(attachment);
  }

  @Delete('attachments/:attachmentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete an attachment',
    description: 'Any project member may delete an attachment.',
  })
  @ApiNoContentResponse({ description: 'The attachment is deleted' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.AttachmentNotFound)
  async deleteAttachment(
    @CurrentActor() actor: Actor,
    @Param() params: AttachmentParams,
  ): Promise<void> {
    await this.attachments.delete(actor, params.attachmentId);
  }
}
