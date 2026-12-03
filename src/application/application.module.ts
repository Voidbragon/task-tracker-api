import { Module } from '@nestjs/common';
import { AttachmentFiles } from './attachments/attachment-files.js';
import { AttachmentService } from './attachments/attachment.service.js';
import { DefaultAttachmentService } from './attachments/default-attachment.service.js';
import { AuthService } from './auth/auth.service.js';
import { DefaultAuthService } from './auth/default-auth.service.js';
import { CommentService } from './comments/comment.service.js';
import { DefaultCommentService } from './comments/default-comment.service.js';
import { DefaultProjectMemberService } from './projects/default-project-member.service.js';
import { DefaultProjectService } from './projects/default-project.service.js';
import { ProjectAccess } from './projects/project-access.js';
import { ProjectMemberService } from './projects/project-member.service.js';
import { ProjectService } from './projects/project.service.js';
import { DefaultTaskService } from './tasks/default-task.service.js';
import { TaskService } from './tasks/task.service.js';
import { UserSummaries } from './users/user-summaries.js';

@Module({
  providers: [
    ProjectAccess,
    UserSummaries,
    AttachmentFiles,
    { provide: AuthService, useClass: DefaultAuthService },
    { provide: ProjectService, useClass: DefaultProjectService },
    { provide: ProjectMemberService, useClass: DefaultProjectMemberService },
    { provide: TaskService, useClass: DefaultTaskService },
    { provide: AttachmentService, useClass: DefaultAttachmentService },
    { provide: CommentService, useClass: DefaultCommentService },
  ],
  exports: [
    AuthService,
    ProjectService,
    ProjectMemberService,
    TaskService,
    AttachmentService,
    CommentService,
  ],
})
export class ApplicationModule {}
