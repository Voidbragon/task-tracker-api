export interface ProjectDto {
  readonly id: string;
  readonly key: string;
  readonly name: string;
  readonly description: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateProjectData {
  readonly key: string;
  readonly name: string;
  readonly description: string | null;
}

export interface UpdateProjectData {
  readonly name?: string;
  readonly description?: string | null;
}
