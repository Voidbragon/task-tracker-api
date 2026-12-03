import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { StorageConfig } from '../../../src/config/storage.config.js';
import { LocalFileStorage } from '../../../src/infrastructure/storage/local-file-storage.js';

describe('LocalFileStorage', () => {
  const fixturePath = join(import.meta.dirname, '../../fixtures/deck-plate.dxf');
  const key = 'tasks/019b0000-0000-7000-8000-000000000201/deck-plate-dxf/1';
  let storagePath: string;
  let config: StorageConfig;
  let storage: LocalFileStorage;

  beforeEach(async () => {
    storagePath = await mkdtemp(join(tmpdir(), 'task-tracker-storage-'));
    config = new StorageConfig(storagePath);
    storage = new LocalFileStorage(config);
  });

  afterEach(async () => {
    await rm(storagePath, { recursive: true, force: true });
  });

  it('stores a staged file under its key', async () => {
    await storage.store({ key, stagedPath: fixturePath });

    const stored = await readFile(join(config.attachmentsPath, key));
    const fixture = await readFile(fixturePath);
    expect(stored.equals(fixture)).toBe(true);
  });

  it('removes a stored file', async () => {
    await storage.store({ key, stagedPath: fixturePath });

    await storage.remove(key);

    await expect(stat(join(config.attachmentsPath, key))).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('removes a file that is already gone without an error', async () => {
    await expect(storage.remove(key)).resolves.toBeUndefined();
  });

  it('refuses a key that points outside the storage folder', async () => {
    await expect(
      storage.store({ key: '../../etc/passwd', stagedPath: fixturePath }),
    ).rejects.toThrow('outside the storage folder');
  });
});
