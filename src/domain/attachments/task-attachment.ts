export interface TaskAttachmentMetaData {
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly storageKey: string;
  readonly [key: string]: unknown;
}

export interface TaskAttachment {
  readonly id: string;
  readonly taskId: string;
  readonly uploadedById: string | null;
  readonly name: string;
  readonly slug: string;
  readonly version: number;
  readonly metaData: TaskAttachmentMetaData;
  readonly createdAt: Date;
}
