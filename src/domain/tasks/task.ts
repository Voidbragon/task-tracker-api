import type { TaskStatus } from './task-status.js';

export interface Task {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly description: string | null;
  readonly status: TaskStatus;
  readonly assigneeId: string | null;
  readonly createdById: string | null;
  readonly dueDate: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
