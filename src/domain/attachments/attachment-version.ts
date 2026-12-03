export type AttachmentMetadata = Readonly<Record<string, unknown>>;

export interface AttachmentVersion {
  readonly id: string;
  readonly attachmentId: string;
  readonly version: number;
  readonly originalName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly checksumSha256: string;
  readonly storageKey: string;
  readonly metadata: AttachmentMetadata;
  readonly uploadedById: string | null;
  readonly createdAt: Date;
}
