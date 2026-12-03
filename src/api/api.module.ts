import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { MulterModule } from '@nestjs/platform-express';
import { ApplicationModule } from '../application/application.module.js';
import { AppConfig } from '../config/app.config.js';
import { StorageConfig } from '../config/storage.config.js';
import { AttachmentsController } from './attachments/attachments.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { CommentsController } from './comments/comments.controller.js';
import { ApiExceptionFilter } from './common/api-exception.filter.js';
import { RequestValidationPipe } from './common/request-validation.js';
import { ResponseSerializerInterceptor } from './common/response-serializer.interceptor.js';
import { HealthController } from './health/health.controller.js';
import { ProjectMembersController } from './projects/project-members.controller.js';
import { ProjectsController } from './projects/projects.controller.js';
import { TasksController } from './tasks/tasks.controller.js';

@Module({
  imports: [
    ApplicationModule,
    MulterModule.registerAsync({
      inject: [AppConfig, StorageConfig],
      useFactory: (config: AppConfig, storage: StorageConfig) => ({
        dest: storage.stagingPath,
        limits: { fileSize: config.attachmentMaxSizeBytes, files: 1 },
        defParamCharset: 'utf8',
      }),
    }),
  ],
  controllers: [
    HealthController,
    AuthController,
    ProjectsController,
    ProjectMembersController,
    TasksController,
    AttachmentsController,
    CommentsController,
  ],
  providers: [
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
    { provide: APP_PIPE, useClass: RequestValidationPipe },
    { provide: APP_INTERCEPTOR, useClass: ResponseSerializerInterceptor },
  ],
})
export class ApiModule {}
