import { Injectable } from '@nestjs/common';
import type { AttachmentVersion } from '#domain/attachments/attachment-version.js';
import type { TaskAttachment } from '#domain/attachments/task-attachment.js';
import type { Actor } from '#application/common/actor.js';
import { ApplicationError } from '#application/common/application-error.js';
import { ErrorCode } from '#application/common/error-code.js';
import { UnitOfWork } from '#application/common/unit-of-work.js';
import { ProjectAccess } from '#application/projects/project-access.js';
import { UserSummaries, type UserSummaryLookup } from '#application/users/user-summaries.js';
import { AbstractAttachmentService } from './abstract-attachment.service.js';
import { AttachmentFiles } from './attachment-files.js';
import {
  AttachmentVersionRepository,
  type NewAttachmentVersion,
} from './attachment-version.repository.js';
import type {
  AttachmentContent,
  AttachmentDto,
  AttachmentVersionDto,
  UploadedFileData,
} from './attachment.dto.js';
import { FileStorage, type StoredFile } from './file-storage.js';
import { TaskAttachmentRepository } from './task-attachment.repository.js';

@Injectable()
export class AttachmentService extends AbstractAttachmentService {
  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly attachments: TaskAttachmentRepository,
    private readonly versions: AttachmentVersionRepository,
    private readonly storage: FileStorage,
    private readonly files: AttachmentFiles,
    private readonly access: ProjectAccess,
    private readonly summaries: UserSummaries,
  ) {
    super();
  }

  async list(actor: Actor, taskId: string): Promise<AttachmentDto[]> {
    await this.access.task(actor, taskId);
    const attachments = await this.attachments.findByTask(taskId);
    const latest = await this.versions.findLatest(attachments.map((attachment) => attachment.id));
    const users = await this.uploadersOf(latest);
    const latestById = new Map(latest.map((version) => [version.attachmentId, version]));
    return attachments.flatMap((attachment) => {
      const version = latestById.get(attachment.id);
      return version === undefined ? [] : [this.toDto(attachment, version, users)];
    });
  }

  async upload(actor: Actor, taskId: string, file: UploadedFileData): Promise<AttachmentDto> {
    await this.access.task(actor, taskId);
    const stored = await this.storage.store(file.stagedPath);
    const { attachment, version } = await this.files.keepOnlyIf(stored.key, () =>
      this.unitOfWork.run(async () => {
        const created = await this.attachments.create({ taskId, name: file.name });
        const first = await this.versions.addNext(this.newVersion(created.id, actor, file, stored));
        return { attachment: created, version: first };
      }),
    );
    const users = await this.uploadersOf([version]);
    return this.toDto(attachment, version, users);
  }

  async listVersions(actor: Actor, attachmentId: string): Promise<AttachmentVersionDto[]> {
    await this.attachmentOf(actor, attachmentId);
    const versions = await this.versions.findByAttachment(attachmentId);
    const users = await this.uploadersOf(versions);
    return versions.map((version) => this.toVersionDto(version, users));
  }

  async uploadVersion(
    actor: Actor,
    attachmentId: string,
    file: UploadedFileData,
  ): Promise<AttachmentVersionDto> {
    await this.attachmentOf(actor, attachmentId);
    const stored = await this.storage.store(file.stagedPath);
    const version = await this.files.keepOnlyIf(stored.key, () =>
      this.unitOfWork.run(async () => {
        const locked = await this.attachments.findByIdForUpdate(attachmentId);
        if (locked === null) {
          throw this.notFound();
        }
        const added = await this.versions.addNext(
          this.newVersion(attachmentId, actor, file, stored),
        );
        await this.attachments.touch(attachmentId);
        return added;
      }),
    );
    const users = await this.uploadersOf([version]);
    return this.toVersionDto(version, users);
  }

  async download(actor: Actor, attachmentId: string, version: number): Promise<AttachmentContent> {
    await this.attachmentOf(actor, attachmentId);
    const found = await this.versions.find(attachmentId, version);
    if (found === null) {
      throw new ApplicationError(
        ErrorCode.AttachmentVersionNotFound,
        'The attachment has no such version',
      );
    }
    const stream = await this.storage.open(found.storageKey);
    return {
      fileName: found.originalName,
      contentType: found.contentType,
      sizeBytes: found.sizeBytes,
      checksumSha256: found.checksumSha256,
      stream,
    };
  }

  async delete(actor: Actor, attachmentId: string): Promise<void> {
    await this.attachmentOf(actor, attachmentId);
    await this.files.removeAfter({ attachmentId }, async () => {
      await this.attachments.delete(attachmentId);
    });
  }

  private async attachmentOf(actor: Actor, attachmentId: string): Promise<TaskAttachment> {
    const attachment = await this.attachments.findById(attachmentId);
    if (attachment === null) {
      throw this.notFound();
    }
    await this.access.task(actor, attachment.taskId, () => this.notFound());
    return attachment;
  }

  private notFound(): ApplicationError {
    return new ApplicationError(ErrorCode.AttachmentNotFound, 'The attachment does not exist');
  }

  private newVersion(
    attachmentId: string,
    actor: Actor,
    file: UploadedFileData,
    stored: StoredFile,
  ): NewAttachmentVersion {
    return {
      attachmentId,
      originalName: file.name,
      contentType: file.contentType,
      sizeBytes: file.sizeBytes,
      checksumSha256: stored.checksumSha256,
      storageKey: stored.key,
      metadata: file.metadata,
      uploadedById: actor.userId,
    };
  }

  private uploadersOf(versions: readonly AttachmentVersion[]): Promise<UserSummaryLookup> {
    return this.summaries.load(versions.map((version) => version.uploadedById));
  }

  private toDto(
    attachment: TaskAttachment,
    version: AttachmentVersion,
    users: UserSummaryLookup,
  ): AttachmentDto {
    return {
      id: attachment.id,
      taskId: attachment.taskId,
      name: attachment.name,
      latestVersion: this.toVersionDto(version, users),
      createdAt: attachment.createdAt,
      updatedAt: attachment.updatedAt,
    };
  }

  private toVersionDto(version: AttachmentVersion, users: UserSummaryLookup): AttachmentVersionDto {
    return {
      id: version.id,
      version: version.version,
      originalName: version.originalName,
      contentType: version.contentType,
      sizeBytes: version.sizeBytes,
      checksumSha256: version.checksumSha256,
      metadata: version.metadata,
      uploadedBy: users.of(version.uploadedById),
      createdAt: version.createdAt,
    };
  }
}
