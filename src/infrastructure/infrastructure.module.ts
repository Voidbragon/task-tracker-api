import { ClsPluginTransactional } from '@nestjs-cls/transactional';
import { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClsModule } from 'nestjs-cls';
import { DataSource } from 'typeorm';
import { AttachmentVersionRepository } from '../application/attachments/attachment-version.repository.js';
import { FileStorage } from '../application/attachments/file-storage.js';
import { TaskAttachmentRepository } from '../application/attachments/task-attachment.repository.js';
import { AccessTokenIssuer } from '../application/auth/access-token-issuer.js';
import { Authenticator } from '../application/auth/authenticator.js';
import { DemoLoginPolicy } from '../application/auth/demo-login-policy.js';
import { CommentRepository } from '../application/comments/comment.repository.js';
import { UnitOfWork } from '../application/common/unit-of-work.js';
import { ReadinessProbe } from '../application/health/readiness-probe.js';
import { ProjectMemberRepository } from '../application/projects/project-member.repository.js';
import { ProjectRepository } from '../application/projects/project.repository.js';
import { TaskRepository } from '../application/tasks/task.repository.js';
import { UserRepository } from '../application/users/user.repository.js';
import { AuthConfig } from '../config/auth.config.js';
import { DatabaseConfig } from '../config/database.config.js';
import { ConfiguredDemoLoginPolicy } from './auth/configured-demo-login-policy.js';
import { JwtAccessTokenIssuer } from './auth/jwt-access-token-issuer.js';
import { JwtAuthenticator } from './auth/jwt-authenticator.js';
import { ConstraintErrorsInterceptor } from './persistence/constraint-errors.interceptor.js';
import { dataSourceOptions } from './persistence/data-source-options.js';
import { DatabaseReadinessProbe } from './persistence/database-readiness-probe.js';
import { TypeOrmAttachmentVersionRepository } from './persistence/repositories/typeorm-attachment-version.repository.js';
import { TypeOrmCommentRepository } from './persistence/repositories/typeorm-comment.repository.js';
import { TypeOrmProjectMemberRepository } from './persistence/repositories/typeorm-project-member.repository.js';
import { TypeOrmProjectRepository } from './persistence/repositories/typeorm-project.repository.js';
import { TypeOrmTaskAttachmentRepository } from './persistence/repositories/typeorm-task-attachment.repository.js';
import { TypeOrmTaskRepository } from './persistence/repositories/typeorm-task.repository.js';
import { TypeOrmUserRepository } from './persistence/repositories/typeorm-user.repository.js';
import { TransactionalUnitOfWork } from './persistence/transactional-unit-of-work.js';
import { LocalFileStorage } from './storage/local-file-storage.js';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [DatabaseConfig],
      useFactory: (database: DatabaseConfig) => dataSourceOptions(database),
    }),
    ClsModule.forRoot(),
    ClsModule.registerPlugins([
      new ClsPluginTransactional({
        imports: [TypeOrmModule],
        adapter: new TransactionalAdapterTypeOrm({ dataSourceToken: DataSource }),
      }),
    ]),
    JwtModule.registerAsync({
      inject: [AuthConfig],
      useFactory: (auth: AuthConfig) => ({
        secret: auth.jwtSecret,
        signOptions: { algorithm: 'HS256', expiresIn: auth.tokenTtlSeconds },
        verifyOptions: { algorithms: ['HS256'] },
      }),
    }),
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: ConstraintErrorsInterceptor },
    { provide: UnitOfWork, useClass: TransactionalUnitOfWork },
    { provide: UserRepository, useClass: TypeOrmUserRepository },
    { provide: ProjectRepository, useClass: TypeOrmProjectRepository },
    { provide: ProjectMemberRepository, useClass: TypeOrmProjectMemberRepository },
    { provide: TaskRepository, useClass: TypeOrmTaskRepository },
    { provide: TaskAttachmentRepository, useClass: TypeOrmTaskAttachmentRepository },
    { provide: AttachmentVersionRepository, useClass: TypeOrmAttachmentVersionRepository },
    { provide: CommentRepository, useClass: TypeOrmCommentRepository },
    { provide: FileStorage, useClass: LocalFileStorage },
    { provide: ReadinessProbe, useClass: DatabaseReadinessProbe },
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
    CommentRepository,
    FileStorage,
    ReadinessProbe,
    Authenticator,
    AccessTokenIssuer,
    DemoLoginPolicy,
  ],
})
export class InfrastructureModule {}
