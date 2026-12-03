export interface StoredFile {
  readonly key: string;
  readonly contentType: string;
  readonly content: Uint8Array;
}

export abstract class FileStorage {
  abstract store(file: StoredFile): Promise<void>;
  abstract downloadUrl(key: string): Promise<string>;
  abstract remove(key: string): Promise<void>;
}
