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
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiNoContentResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AttachmentService } from '../../application/attachments/attachment.service.js';
import type { Actor } from '../../application/common/actor.js';
import { ErrorCode } from '../../application/common/error-code.js';
import type { AttachmentDto } from '../../application/attachments/attachment.dto.js';
import { CurrentActor } from '../auth/current-actor.decorator.js';
import { Protected } from '../auth/protected.decorator.js';
import { DataResponse } from '../common/envelope.js';
import { ApiData, ApiErrors } from '../common/openapi.js';
import { AttachmentFilePipe } from './attachment-file.pipe.js';
import {
  AttachmentParams,
  TaskAttachmentsParams,
  UploadAttachmentRequest,
} from './attachment.requests.js';
import { AttachmentResponse } from './attachment.responses.js';

@ApiTags('Attachments')
@Protected()
@Controller()
export class AttachmentsController {
  constructor(private readonly attachments: AttachmentService) {}

  @Get('tasks/:taskId/attachments')
  @ApiOperation({
    summary: 'List the files attached to a task',
    description: 'Sorted by upload time, oldest first.',
  })
  @ApiData(AttachmentResponse, { isArray: true, description: 'All attachments of the task' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.TaskNotFound)
  async listAttachments(
    @CurrentActor() actor: Actor,
    @Param() params: TaskAttachmentsParams,
  ): Promise<DataResponse<AttachmentDto[]>> {
    const attachments = await this.attachments.list(actor, params.taskId);
    return new DataResponse(attachments);
  }

  @Post('tasks/:taskId/attachments')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Attach a file to a task',
    description:
      'Send the file as `multipart/form-data` in the `file` field, one file per request. The file must not be empty, its name is at most 255 characters, and the size limit is 25 MB unless the deployment sets another one.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadAttachmentRequest })
  @ApiData(AttachmentResponse, {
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
      fileName: file.originalname,
      contentType: file.mimetype,
      content: file.buffer,
    });
    return new DataResponse(attachment);
  }

  @Delete('attachments/:attachmentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an attachment' })
  @ApiNoContentResponse({ description: 'The attachment is deleted' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.AttachmentNotFound)
  async deleteAttachment(
    @CurrentActor() actor: Actor,
    @Param() params: AttachmentParams,
  ): Promise<void> {
    await this.attachments.delete(actor, params.attachmentId);
  }
}
