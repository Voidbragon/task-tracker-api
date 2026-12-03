export interface TaskAttachment {
  readonly id: string;
  readonly taskId: string;
  readonly uploadedById: string | null;
  readonly fileName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly storageKey: string;
  readonly createdAt: Date;
}
