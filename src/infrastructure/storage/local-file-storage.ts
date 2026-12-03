import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { Injectable } from '@nestjs/common';
import { FileStorage, type StagedFile } from '../../application/attachments/file-storage.js';
import { StorageConfig } from '../../config/storage.config.js';

@Injectable()
export class LocalFileStorage extends FileStorage {
  private readonly baseUrl = 'https://files.invalid';

  constructor(private readonly config: StorageConfig) {
    super();
  }

  async store(file: StagedFile): Promise<void> {
    const target = this.pathOf(file.key);
    await mkdir(dirname(target), { recursive: true });
    await pipeline(createReadStream(file.stagedPath), createWriteStream(target));
  }

  async downloadUrl(key: string): Promise<string> {
    return `${this.baseUrl}/${encodeURI(key)}`;
  }

  async remove(key: string): Promise<void> {
    await rm(this.pathOf(key), { force: true });
  }

  private pathOf(key: string): string {
    const target = resolve(this.config.attachmentsPath, key);
    if (!target.startsWith(this.config.attachmentsPath + sep)) {
      throw new Error(`Storage key "${key}" points outside the storage folder`);
    }
    return target;
  }
}
