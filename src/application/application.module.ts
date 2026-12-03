import { Module } from '@nestjs/common';
import { AbstractAttachmentService } from './attachments/abstract-attachment.service.js';
import { AttachmentFiles } from './attachments/attachment-files.js';
import { AttachmentService } from './attachments/attachment.service.js';
import { AbstractAuthService } from './auth/abstract-auth.service.js';
import { AuthService } from './auth/auth.service.js';
import { AbstractCommentService } from './comments/abstract-comment.service.js';
import { CommentService } from './comments/comment.service.js';
import { AbstractProjectMemberService } from './projects/abstract-project-member.service.js';
import { AbstractProjectService } from './projects/abstract-project.service.js';
import { ProjectAccess } from './projects/project-access.js';
import { ProjectMemberService } from './projects/project-member.service.js';
import { ProjectService } from './projects/project.service.js';
import { AbstractTaskService } from './tasks/abstract-task.service.js';
import { TaskService } from './tasks/task.service.js';
import { UserSummaries } from './users/user-summaries.js';

@Module({
  providers: [
    ProjectAccess,
    UserSummaries,
    AttachmentFiles,
    { provide: AbstractAuthService, useClass: AuthService },
    { provide: AbstractProjectService, useClass: ProjectService },
    { provide: AbstractProjectMemberService, useClass: ProjectMemberService },
    { provide: AbstractTaskService, useClass: TaskService },
    { provide: AbstractAttachmentService, useClass: AttachmentService },
    { provide: AbstractCommentService, useClass: CommentService },
  ],
  exports: [
    AbstractAuthService,
    AbstractProjectService,
    AbstractProjectMemberService,
    AbstractTaskService,
    AbstractAttachmentService,
    AbstractCommentService,
  ],
})
export class ApplicationModule {}
