import { Module } from '@nestjs/common';
import { AttachmentService } from './attachments/attachment.service.js';
import { NotImplementedAttachmentService } from './attachments/not-implemented-attachment.service.js';
import { Authenticator } from './auth/authenticator.js';
import { NotImplementedAuthenticator } from './auth/not-implemented-authenticator.js';
import { CommentService } from './comments/comment.service.js';
import { NotImplementedCommentService } from './comments/not-implemented-comment.service.js';
import { NotImplementedProjectMemberService } from './projects/not-implemented-project-member.service.js';
import { NotImplementedProjectService } from './projects/not-implemented-project.service.js';
import { ProjectMemberService } from './projects/project-member.service.js';
import { ProjectService } from './projects/project.service.js';
import { NotImplementedTaskService } from './tasks/not-implemented-task.service.js';
import { TaskService } from './tasks/task.service.js';

@Module({
  providers: [
    { provide: Authenticator, useClass: NotImplementedAuthenticator },
    { provide: ProjectService, useClass: NotImplementedProjectService },
    { provide: ProjectMemberService, useClass: NotImplementedProjectMemberService },
    { provide: TaskService, useClass: NotImplementedTaskService },
    { provide: AttachmentService, useClass: NotImplementedAttachmentService },
    { provide: CommentService, useClass: NotImplementedCommentService },
  ],
  exports: [
    Authenticator,
    ProjectService,
    ProjectMemberService,
    TaskService,
    AttachmentService,
    CommentService,
  ],
})
export class ApplicationModule {}
