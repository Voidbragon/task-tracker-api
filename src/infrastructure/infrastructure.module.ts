import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileStorage } from '../application/attachments/file-storage.js';
import { TaskAttachmentRepository } from '../application/attachments/task-attachment.repository.js';
import { TaskCommentRepository } from '../application/comments/task-comment.repository.js';
import { UnitOfWork } from '../application/common/unit-of-work.js';
import { ReadinessProbe } from '../application/health/readiness-probe.js';
import { ProjectMemberRepository } from '../application/projects/project-member.repository.js';
import { ProjectRepository } from '../application/projects/project.repository.js';
import { TaskRepository } from '../application/tasks/task.repository.js';
import { UserRepository } from '../application/users/user.repository.js';
import { DatabaseConfig } from '../config/database.config.js';
import { dataSourceOptions } from './persistence/data-source-options.js';
import { DatabaseReadinessProbe } from './persistence/database-readiness-probe.js';
import { TypeOrmProjectMemberRepository } from './persistence/repositories/typeorm-project-member.repository.js';
import { TypeOrmProjectRepository } from './persistence/repositories/typeorm-project.repository.js';
import { TypeOrmTaskAttachmentRepository } from './persistence/repositories/typeorm-task-attachment.repository.js';
import { TypeOrmTaskCommentRepository } from './persistence/repositories/typeorm-task-comment.repository.js';
import { TypeOrmTaskRepository } from './persistence/repositories/typeorm-task.repository.js';
import { TypeOrmUserRepository } from './persistence/repositories/typeorm-user.repository.js';
import { TypeOrmUnitOfWork } from './persistence/typeorm-unit-of-work.js';
import { DiscardingFileStorage } from './storage/discarding-file-storage.js';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [DatabaseConfig],
      useFactory: (database: DatabaseConfig) => dataSourceOptions(database),
    }),
  ],
  providers: [
    TypeOrmUnitOfWork,
    { provide: UnitOfWork, useExisting: TypeOrmUnitOfWork },
    { provide: UserRepository, useClass: TypeOrmUserRepository },
    { provide: ProjectRepository, useClass: TypeOrmProjectRepository },
    { provide: ProjectMemberRepository, useClass: TypeOrmProjectMemberRepository },
    { provide: TaskRepository, useClass: TypeOrmTaskRepository },
    { provide: TaskAttachmentRepository, useClass: TypeOrmTaskAttachmentRepository },
    { provide: TaskCommentRepository, useClass: TypeOrmTaskCommentRepository },
    { provide: FileStorage, useClass: DiscardingFileStorage },
    { provide: ReadinessProbe, useClass: DatabaseReadinessProbe },
  ],
  exports: [
    UnitOfWork,
    UserRepository,
    ProjectRepository,
    ProjectMemberRepository,
    TaskRepository,
    TaskAttachmentRepository,
    TaskCommentRepository,
    FileStorage,
    ReadinessProbe,
  ],
})
export class InfrastructureModule {}
