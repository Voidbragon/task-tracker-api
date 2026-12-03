import type { Readable } from 'node:stream';

export interface StoredFile {
  readonly key: string;
  readonly checksumSha256: string;
}

export abstract class FileStorage {
  abstract store(stagedPath: string): Promise<StoredFile>;
  abstract open(key: string): Promise<Readable>;
  abstract remove(key: string): Promise<void>;
}
