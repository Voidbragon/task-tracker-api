import { FileStorage } from '../../application/attachments/file-storage.js';

export class DiscardingFileStorage extends FileStorage {
  private readonly baseUrl = 'https://files.invalid';

  async store(): Promise<void> {}

  async downloadUrl(key: string): Promise<string> {
    return `${this.baseUrl}/${encodeURI(key)}`;
  }

  async remove(): Promise<void> {}
}
