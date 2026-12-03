import type { Actor } from '#application/common/actor.js';
import type {
  AttachmentContent,
  AttachmentDto,
  AttachmentVersionDto,
  UploadedFileData,
} from './attachment.dto.js';

export abstract class AbstractAttachmentService {
  abstract list(actor: Actor, taskId: string): Promise<AttachmentDto[]>;
  abstract upload(actor: Actor, taskId: string, file: UploadedFileData): Promise<AttachmentDto>;
  abstract listVersions(actor: Actor, attachmentId: string): Promise<AttachmentVersionDto[]>;
  abstract uploadVersion(
    actor: Actor,
    attachmentId: string,
    file: UploadedFileData,
  ): Promise<AttachmentVersionDto>;
  abstract download(
    actor: Actor,
    attachmentId: string,
    version: number,
  ): Promise<AttachmentContent>;
  abstract delete(actor: Actor, attachmentId: string): Promise<void>;
}
