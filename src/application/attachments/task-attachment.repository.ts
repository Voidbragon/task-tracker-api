import type { TaskAttachment } from '../../domain/attachments/task-attachment.js';

export interface NewTaskAttachment {
  readonly taskId: string;
  readonly name: string;
}

export abstract class TaskAttachmentRepository {
  abstract findById(id: string): Promise<TaskAttachment | null>;
  abstract findByIdForUpdate(id: string): Promise<TaskAttachment | null>;
  abstract findByTask(taskId: string): Promise<TaskAttachment[]>;
  abstract create(attachment: NewTaskAttachment): Promise<TaskAttachment>;
  abstract touch(id: string): Promise<void>;
  abstract delete(id: string): Promise<boolean>;
}
