import { ProjectMemberEntity } from './project-member.entity.js';
import { ProjectEntity } from './project.entity.js';
import { TaskAttachmentVersionEntity } from './task-attachment-version.entity.js';
import { TaskAttachmentEntity } from './task-attachment.entity.js';
import { TaskCommentEntity } from './task-comment.entity.js';
import { TaskEntity } from './task.entity.js';
import { UserEntity } from './user.entity.js';

export const entities = [
  UserEntity,
  ProjectEntity,
  ProjectMemberEntity,
  TaskEntity,
  TaskAttachmentEntity,
  TaskCommentEntity,
  TaskAttachmentVersionEntity,
];
