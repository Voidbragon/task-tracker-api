import type {
  AttachmentMetadata,
  AttachmentVersion,
} from '#domain/attachments/attachment-version.js';

export interface NewAttachmentVersion {
  readonly attachmentId: string;
  readonly originalName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly checksumSha256: string;
  readonly storageKey: string;
  readonly metadata: AttachmentMetadata;
  readonly uploadedById: string | null;
}

export type StorageKeyScope =
  { readonly projectId: string } | { readonly taskId: string } | { readonly attachmentId: string };

export abstract class AttachmentVersionRepository {
  abstract find(attachmentId: string, version: number): Promise<AttachmentVersion | null>;
  abstract findByAttachment(attachmentId: string): Promise<AttachmentVersion[]>;
  abstract findLatestByTask(taskId: string): Promise<ReadonlyMap<string, AttachmentVersion>>;
  abstract findStorageKeys(scope: StorageKeyScope): Promise<string[]>;
  abstract addNext(version: NewAttachmentVersion): Promise<AttachmentVersion>;
}
