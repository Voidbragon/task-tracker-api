import type { TaskAttachment } from '../../domain/attachments/task-attachment.js';

export interface NewTaskAttachment {
  readonly taskId: string;
  readonly uploadedById: string | null;
  readonly fileName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly storageKey: string;
}

export abstract class TaskAttachmentRepository {
  abstract findById(id: string): Promise<TaskAttachment | null>;
  abstract findByTask(taskId: string): Promise<TaskAttachment[]>;
  abstract create(attachment: NewTaskAttachment): Promise<TaskAttachment>;
  abstract delete(id: string): Promise<boolean>;
}
