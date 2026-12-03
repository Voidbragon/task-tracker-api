import { resolve } from 'node:path';
import type { Environment } from './environment.js';

export class StorageConfig {
  readonly stagingPath: string;
  readonly attachmentsPath: string;

  constructor(path: string) {
    this.stagingPath = resolve(path, 'tmp');
    this.attachmentsPath = resolve(path, 'attachments');
  }

  static fromEnvironment(environment: Environment): StorageConfig {
    return new StorageConfig(environment.STORAGE_PATH);
  }
}
