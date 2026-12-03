export interface TaskComment {
  readonly id: string;
  readonly taskId: string;
  readonly authorId: string | null;
  readonly body: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
