import { DataSource } from 'typeorm';
import { TaskStatus } from '../../src/domain/tasks/task-status.js';
import { as, startApi, type Api } from '../support/api.js';
import { Factory } from '../support/factory.js';
import { emptyDatabase } from '../support/persistence.js';

describe('Tasks', () => {
  let api: Api;
  let factory: Factory;

  beforeAll(async () => {
    api = await startApi();
    factory = new Factory(api.get(DataSource));
  });

  beforeEach(async () => {
    await emptyDatabase(api.get(DataSource));
  });

  afterAll(async () => {
    await api.close();
  });

  it('creates a task in the todo status with the current user as creator', async () => {
    const { project, member } = await factory.projectWithMember();

    const response = await as(api, member)('post', `/api/projects/${project.id}/tasks`).send({
      title: 'Issue drawings',
      assigneeId: member.id,
    });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      status: 'todo',
      assignee: { id: member.id, email: member.email },
      createdBy: { id: member.id },
    });
  });

  it('refuses an assignee who is not a member of the project', async () => {
    const { project, member } = await factory.projectWithMember();
    const outsider = await factory.user();

    const response = await as(api, member)('post', `/api/projects/${project.id}/tasks`).send({
      title: 'Issue drawings',
      assigneeId: outsider.id,
    });

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('ASSIGNEE_NOT_PROJECT_MEMBER');
  });

  it('hands the filters of the list to the search', async () => {
    const { project, member } = await factory.projectWithMember();
    const done = await factory.task(project, { status: TaskStatus.Done });
    await factory.task(project, { status: TaskStatus.Todo });

    const response = await as(api, member)('get', `/api/projects/${project.id}/tasks?status=done`);

    expect(response.status).toBe(200);
    expect(response.body.data.map((task: { id: string }) => task.id)).toEqual([done.id]);
  });

  it('hides a task from a user who is not a member of its project', async () => {
    const task = await factory.task(await factory.project());
    const outsider = await factory.user();

    const response = await as(api, outsider)('get', `/api/tasks/${task.id}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('TASK_NOT_FOUND');
  });

  it('moves a task to another status', async () => {
    const { project, member } = await factory.projectWithMember();
    const task = await factory.task(project);

    const response = await as(api, member)('patch', `/api/tasks/${task.id}`).send({
      status: 'in_review',
    });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('in_review');
  });

  it('deletes a task', async () => {
    const { project, member } = await factory.projectWithMember();
    const task = await factory.task(project);
    const call = as(api, member);

    const removal = await call('delete', `/api/tasks/${task.id}`);
    const read = await call('get', `/api/tasks/${task.id}`);

    expect(removal.status).toBe(204);
    expect(read.status).toBe(404);
  });
});
