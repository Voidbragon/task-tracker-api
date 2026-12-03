export interface Attachment {
  readonly id: string;
  readonly taskId: string;
  readonly name: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
