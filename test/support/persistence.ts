import { Test, type TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { ConfigurationModule } from '../../src/config/configuration.module.js';
import { InfrastructureModule } from '../../src/infrastructure/infrastructure.module.js';

export interface Persistence {
  readonly module: TestingModule;
  readonly dataSource: DataSource;
}

export async function startPersistence(): Promise<Persistence> {
  const module = await Test.createTestingModule({
    imports: [ConfigurationModule, InfrastructureModule],
  }).compile();
  return { module, dataSource: module.get(DataSource) };
}

export async function emptyDatabase(dataSource: DataSource): Promise<void> {
  await dataSource.query(
    'TRUNCATE users, projects, project_members, tasks, task_attachments, task_attachment_versions, task_comments',
  );
}
