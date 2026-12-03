import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AttachmentVersionRepository } from '../application/attachments/attachment-version.repository.js';
import { FileStorage } from '../application/attachments/file-storage.js';
import { TaskAttachmentRepository } from '../application/attachments/task-attachment.repository.js';
import { AccessTokenIssuer } from '../application/auth/access-token-issuer.js';
import { Authenticator } from '../application/auth/authenticator.js';
import { DemoLoginPolicy } from '../application/auth/demo-login-policy.js';
import { TaskCommentRepository } from '../application/comments/task-comment.repository.js';
import { UnitOfWork } from '../application/common/unit-of-work.js';
import { ReadinessProbe } from '../application/health/readiness-probe.js';
import { ProjectMemberRepository } from '../application/projects/project-member.repository.js';
import { ProjectRepository } from '../application/projects/project.repository.js';
import { TaskRepository } from '../application/tasks/task.repository.js';
import { UserRepository } from '../application/users/user.repository.js';
import { DatabaseConfig } from '../config/database.config.js';
import { ConfiguredDemoLoginPolicy } from './auth/configured-demo-login-policy.js';
import { JwtAccessTokenIssuer } from './auth/jwt-access-token-issuer.js';
import { JwtAuthenticator } from './auth/jwt-authenticator.js';
import { JwtCodec } from './auth/jwt-codec.js';
import { dataSourceOptions } from './persistence/data-source-options.js';
import { DatabaseReadinessProbe } from './persistence/database-readiness-probe.js';
import { TypeOrmAttachmentVersionRepository } from './persistence/repositories/typeorm-attachment-version.repository.js';
import { TypeOrmProjectMemberRepository } from './persistence/repositories/typeorm-project-member.repository.js';
import { TypeOrmProjectRepository } from './persistence/repositories/typeorm-project.repository.js';
import { TypeOrmTaskAttachmentRepository } from './persistence/repositories/typeorm-task-attachment.repository.js';
import { TypeOrmTaskCommentRepository } from './persistence/repositories/typeorm-task-comment.repository.js';
import { TypeOrmTaskRepository } from './persistence/repositories/typeorm-task.repository.js';
import { TypeOrmUserRepository } from './persistence/repositories/typeorm-user.repository.js';
import { TypeOrmUnitOfWork } from './persistence/typeorm-unit-of-work.js';
import { LocalFileStorage } from './storage/local-file-storage.js';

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
    { provide: AttachmentVersionRepository, useClass: TypeOrmAttachmentVersionRepository },
    { provide: TaskCommentRepository, useClass: TypeOrmTaskCommentRepository },
    { provide: FileStorage, useClass: LocalFileStorage },
    { provide: ReadinessProbe, useClass: DatabaseReadinessProbe },
    JwtCodec,
    { provide: Authenticator, useClass: JwtAuthenticator },
    { provide: AccessTokenIssuer, useClass: JwtAccessTokenIssuer },
    { provide: DemoLoginPolicy, useClass: ConfiguredDemoLoginPolicy },
  ],
  exports: [
    UnitOfWork,
    UserRepository,
    ProjectRepository,
    ProjectMemberRepository,
    TaskRepository,
    TaskAttachmentRepository,
    AttachmentVersionRepository,
    TaskCommentRepository,
    FileStorage,
    ReadinessProbe,
    Authenticator,
    AccessTokenIssuer,
    DemoLoginPolicy,
  ],
})
export class InfrastructureModule {}
