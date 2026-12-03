import type { UserSummaryDto } from '../users/user.dto.js';

export interface AttachmentMetaDataDto {
  readonly contentType: string;
  readonly sizeBytes: number;
}

export interface AttachmentDto {
  readonly id: string;
  readonly taskId: string;
  readonly name: string;
  readonly slug: string;
  readonly version: number;
  readonly metaData: AttachmentMetaDataDto;
  readonly downloadUrl: string;
  readonly uploadedBy: UserSummaryDto | null;
  readonly createdAt: Date;
}

export interface UploadAttachmentData {
  readonly name: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly stagedPath: string;
}
