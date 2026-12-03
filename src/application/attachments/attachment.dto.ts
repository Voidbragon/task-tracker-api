import type { UserSummaryDto } from '../users/user.dto.js';

export interface AttachmentDto {
  readonly id: string;
  readonly taskId: string;
  readonly fileName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly downloadUrl: string;
  readonly uploadedBy: UserSummaryDto | null;
  readonly createdAt: Date;
}

export interface UploadAttachmentData {
  readonly fileName: string;
  readonly contentType: string;
  readonly content: Uint8Array;
}
