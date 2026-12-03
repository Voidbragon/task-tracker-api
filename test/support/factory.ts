import type { DataSource } from 'typeorm';
import { ProjectRole } from '../../src/domain/projects/project-role.js';
import { TaskStatus } from '../../src/domain/tasks/task-status.js';
import { ProjectMemberEntity } from '../../src/infrastructure/persistence/entities/project-member.entity.js';
import { ProjectEntity } from '../../src/infrastructure/persistence/entities/project.entity.js';
import { TaskAttachmentVersionEntity } from '../../src/infrastructure/persistence/entities/task-attachment-version.entity.js';
import { TaskAttachmentEntity } from '../../src/infrastructure/persistence/entities/task-attachment.entity.js';
import { TaskCommentEntity } from '../../src/infrastructure/persistence/entities/task-comment.entity.js';
import { TaskEntity } from '../../src/infrastructure/persistence/entities/task.entity.js';
import { UserEntity } from '../../src/infrastructure/persistence/entities/user.entity.js';

export class Factory {
  private sequence = 0;

  constructor(private readonly dataSource: DataSource) {}

  user(overrides: Partial<UserEntity> = {}): Promise<UserEntity> {
    const number = this.next();
    return this.dataSource.manager.save(
      this.dataSource.manager.create(UserEntity, {
        email: `engineer${number}@example.com`,
        fullName: `Engineer ${number}`,
        ...overrides,
      }),
    );
  }

  project(overrides: Partial<ProjectEntity> = {}): Promise<ProjectEntity> {
    const number = this.next();
    return this.dataSource.manager.save(
      this.dataSource.manager.create(ProjectEntity, {
        key: `PRJ${number}`,
        name: `Project ${number}`,
        description: null,
        ...overrides,
      }),
    );
  }

  member(
    project: ProjectEntity,
    user: UserEntity,
    role: ProjectRole = ProjectRole.Member,
  ): Promise<ProjectMemberEntity> {
    return this.dataSource.manager.save(
      this.dataSource.manager.create(ProjectMemberEntity, {
        projectId: project.id,
        userId: user.id,
        role,
      }),
    );
  }

  async projectWithMember(): Promise<{ project: ProjectEntity; member: UserEntity }> {
    const project = await this.project();
    const member = await this.user();
    await this.member(project, member);
    return { project, member };
  }

  task(project: ProjectEntity, overrides: Partial<TaskEntity> = {}): Promise<TaskEntity> {
    return this.dataSource.manager.save(
      this.dataSource.manager.create(TaskEntity, {
        projectId: project.id,
        title: `Task ${this.next()}`,
        description: null,
        status: TaskStatus.Todo,
        assigneeId: null,
        createdById: null,
        dueDate: null,
        ...overrides,
      }),
    );
  }

  comment(
    task: TaskEntity,
    overrides: Partial<TaskCommentEntity> = {},
  ): Promise<TaskCommentEntity> {
    return this.dataSource.manager.save(
      this.dataSource.manager.create(TaskCommentEntity, {
        taskId: task.id,
        authorId: null,
        body: `Comment ${this.next()}`,
        ...overrides,
      }),
    );
  }

  attachment(
    task: TaskEntity,
    overrides: Partial<TaskAttachmentEntity> = {},
  ): Promise<TaskAttachmentEntity> {
    return this.dataSource.manager.save(
      this.dataSource.manager.create(TaskAttachmentEntity, {
        taskId: task.id,
        name: `drawing-${this.next()}.pdf`,
        ...overrides,
      }),
    );
  }

  version(
    attachment: TaskAttachmentEntity,
    overrides: Partial<TaskAttachmentVersionEntity> = {},
  ): Promise<TaskAttachmentVersionEntity> {
    const number = this.next();
    return this.dataSource.manager.save(
      this.dataSource.manager.create(TaskAttachmentVersionEntity, {
        attachmentId: attachment.id,
        version: 1,
        originalName: attachment.name,
        contentType: 'application/pdf',
        sizeBytes: 1024,
        checksumSha256: 'a'.repeat(64),
        storageKey: `test/${attachment.id}/${number}`,
        metadata: {},
        uploadedById: null,
        ...overrides,
      }),
    );
  }

  private next(): number {
    this.sequence += 1;
    return this.sequence;
  }
}
