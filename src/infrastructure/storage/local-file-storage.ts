import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { access, mkdir, rm } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import type { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { Injectable } from '@nestjs/common';
import { FileStorage, type StoredFile } from '../../application/attachments/file-storage.js';
import { StorageConfig } from '../../config/storage.config.js';

@Injectable()
export class LocalFileStorage extends FileStorage {
  constructor(private readonly config: StorageConfig) {
    super();
  }

  async store(stagedPath: string): Promise<StoredFile> {
    const id = randomUUID();
    const key = `${id.slice(0, 2)}/${id}`;
    const target = this.pathOf(key);
    await mkdir(dirname(target), { recursive: true });
    const hash = createHash('sha256');
    const source = createReadStream(stagedPath).on('data', (chunk) => hash.update(chunk));
    await pipeline(source, createWriteStream(target, { flags: 'wx' }));
    return { key, checksumSha256: hash.digest('hex') };
  }

  async open(key: string): Promise<Readable> {
    const path = this.pathOf(key);
    await access(path);
    return createReadStream(path);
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
