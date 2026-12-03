import type { Attachment } from '#domain/attachments/attachment.js';

export interface NewAttachment {
  readonly taskId: string;
  readonly name: string;
}

export abstract class AttachmentRepository {
  abstract findById(id: string): Promise<Attachment | null>;
  abstract findByIdForUpdate(id: string): Promise<Attachment | null>;
  abstract findByTask(taskId: string): Promise<Attachment[]>;
  abstract create(attachment: NewAttachment): Promise<Attachment>;
  abstract touch(id: string): Promise<void>;
  abstract delete(id: string): Promise<boolean>;
}
