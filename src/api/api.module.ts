import { Module } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { MulterModule } from '@nestjs/platform-express';
import { ApplicationModule } from '../application/application.module.js';
import { AppConfig } from '../config/app.config.js';
import { AttachmentsController } from './attachments/attachments.controller.js';
import { CommentsController } from './comments/comments.controller.js';
import { ApiExceptionFilter } from './common/api-exception.filter.js';
import { RequestValidationPipe } from './common/request-validation.js';
import { HealthController } from './health/health.controller.js';
import { ProjectMembersController } from './projects/project-members.controller.js';
import { ProjectsController } from './projects/projects.controller.js';
import { TasksController } from './tasks/tasks.controller.js';

@Module({
  imports: [
    ApplicationModule,
    MulterModule.registerAsync({
      inject: [AppConfig],
      useFactory: (config: AppConfig) => ({
        limits: { fileSize: config.attachmentMaxSizeBytes, files: 1 },
        defParamCharset: 'utf8',
      }),
    }),
  ],
  controllers: [
    HealthController,
    ProjectsController,
    ProjectMembersController,
    TasksController,
    AttachmentsController,
    CommentsController,
  ],
  providers: [
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
    { provide: APP_PIPE, useClass: RequestValidationPipe },
  ],
})
export class ApiModule {}
