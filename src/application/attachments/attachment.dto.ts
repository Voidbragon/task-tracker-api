import type { Readable } from 'node:stream';
import type { AttachmentMetadata } from '#domain/attachments/attachment-version.js';
import type { UserSummaryDto } from '#application/users/user.dto.js';

export interface AttachmentVersionDto {
  readonly id: string;
  readonly version: number;
  readonly originalName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly checksumSha256: string;
  readonly metadata: AttachmentMetadata;
  readonly uploadedBy: UserSummaryDto | null;
  readonly createdAt: Date;
}

export interface AttachmentDto {
  readonly id: string;
  readonly taskId: string;
  readonly name: string;
  readonly latestVersion: AttachmentVersionDto;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface UploadedFileData {
  readonly name: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly stagedPath: string;
  readonly metadata: AttachmentMetadata;
}

export interface AttachmentContent {
  readonly fileName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly checksumSha256: string;
  readonly stream: Readable;
}
