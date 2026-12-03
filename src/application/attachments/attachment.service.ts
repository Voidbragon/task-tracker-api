import type { Actor } from '../common/actor.js';
import type { AttachmentDto, UploadAttachmentData } from './attachment.dto.js';

export abstract class AttachmentService {
  abstract list(actor: Actor, taskId: string): Promise<AttachmentDto[]>;
  abstract upload(actor: Actor, taskId: string, file: UploadAttachmentData): Promise<AttachmentDto>;
  abstract delete(actor: Actor, attachmentId: string): Promise<void>;
}
