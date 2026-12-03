export interface StagedFile {
  readonly key: string;
  readonly stagedPath: string;
}

export abstract class FileStorage {
  abstract store(file: StagedFile): Promise<void>;
  abstract downloadUrl(key: string): Promise<string>;
  abstract remove(key: string): Promise<void>;
}
