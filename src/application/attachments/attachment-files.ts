import { Injectable } from '@nestjs/common';
import {
  AttachmentVersionRepository,
  type StorageKeyScope,
} from './attachment-version.repository.js';
import { FileStorage } from './file-storage.js';

@Injectable()
export class AttachmentFiles {
  constructor(
    private readonly versions: AttachmentVersionRepository,
    private readonly storage: FileStorage,
  ) {}

  async removeAfter(scope: StorageKeyScope, deleteRows: () => Promise<void>): Promise<void> {
    const keys = await this.versions.findStorageKeys(scope);
    await deleteRows();
    await Promise.all(keys.map((key) => this.storage.remove(key)));
  }

  async keepOnlyIf<T>(key: string, saveRows: () => Promise<T>): Promise<T> {
    try {
      const saved = await saveRows();
      return saved;
    } catch (error) {
      await this.storage.remove(key);
      throw error;
    }
  }
}
