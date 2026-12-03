import type {
  TaskAttachment,
  TaskAttachmentMetaData,
} from '../../domain/attachments/task-attachment.js';

export interface NewTaskAttachment {
  readonly taskId: string;
  readonly uploadedById: string | null;
  readonly name: string;
  readonly slug: string;
  readonly metaData: TaskAttachmentMetaData;
}

export abstract class TaskAttachmentRepository {
  abstract findById(id: string): Promise<TaskAttachment | null>;
  abstract findByTask(taskId: string): Promise<TaskAttachment[]>;
  abstract create(attachment: NewTaskAttachment): Promise<TaskAttachment>;
  abstract delete(id: string): Promise<boolean>;
}
