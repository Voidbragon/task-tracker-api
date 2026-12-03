import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buffer } from 'node:stream/consumers';
import { StorageConfig } from '../../../src/config/storage.config.js';
import { LocalFileStorage } from '../../../src/infrastructure/storage/local-file-storage.js';

describe('LocalFileStorage', () => {
  const fixturePath = join(import.meta.dirname, '../../fixtures/deck-plate.dxf');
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

  it('stores a staged file under a new key and reads it back byte for byte', async () => {
    const stored = await storage.store(fixturePath);

    const read = await buffer(await storage.open(stored.key));
    const fixture = await readFile(fixturePath);
    expect(read.equals(fixture)).toBe(true);
  });

  it('reports the SHA-256 checksum of the stored bytes', async () => {
    const fixture = await readFile(fixturePath);

    const stored = await storage.store(fixturePath);

    expect(stored.checksumSha256).toBe(createHash('sha256').update(fixture).digest('hex'));
  });

  it('gives every stored copy of the same file its own key', async () => {
    const first = await storage.store(fixturePath);

    const second = await storage.store(fixturePath);

    expect(second.key).not.toBe(first.key);
  });

  it('removes a stored file', async () => {
    const stored = await storage.store(fixturePath);

    await storage.remove(stored.key);

    await expect(stat(join(config.attachmentsPath, stored.key))).rejects.toMatchObject({
      code: 'ENOENT',
    });
  });

  it('removes a file that is already gone without an error', async () => {
    await expect(storage.remove('ab/missing')).resolves.toBeUndefined();
  });

  it('refuses a key that points outside the storage folder', async () => {
    await expect(storage.open('../../etc/passwd')).rejects.toThrow('outside the storage folder');
  });
});
