import type { PageRequest } from '#application/common/pagination.js';
import type { UserSummaryDto } from '#application/users/user.dto.js';
import type { TaskStatus } from '#domain/tasks/task-status.js';

export interface TaskDto {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly description: string | null;
  readonly status: TaskStatus;
  readonly assignee: UserSummaryDto | null;
  readonly createdBy: UserSummaryDto | null;
  readonly dueDate: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface TaskListCriteria extends PageRequest {
  readonly status?: TaskStatus;
  readonly assigneeId?: string;
  readonly dueBefore?: string;
}

export interface CreateTaskData {
  readonly title: string;
  readonly description: string | null;
  readonly assigneeId: string | null;
  readonly dueDate: string | null;
}

export interface UpdateTaskData {
  readonly title?: string;
  readonly description?: string | null;
  readonly status?: TaskStatus;
  readonly assigneeId?: string | null;
  readonly dueDate?: string | null;
}
