import { DataSource } from 'typeorm';
import { ProjectRole } from '../../src/domain/projects/project-role.js';
import type { TaskEntity } from '../../src/infrastructure/persistence/entities/task.entity.js';
import type { UserEntity } from '../../src/infrastructure/persistence/entities/user.entity.js';
import { as, startApi, type Api } from '../support/api.js';
import { Factory } from '../support/factory.js';
import { emptyDatabase } from '../support/persistence.js';

describe('Comments', () => {
  let api: Api;
  let factory: Factory;
  let task: TaskEntity;
  let owner: UserEntity;
  let author: UserEntity;
  let colleague: UserEntity;

  beforeAll(async () => {
    api = await startApi();
    factory = new Factory(api.get(DataSource));
  });

  beforeEach(async () => {
    await emptyDatabase(api.get(DataSource));
    const project = await factory.project();
    owner = await factory.user();
    author = await factory.user();
    colleague = await factory.user();
    await factory.member(project, owner, ProjectRole.Owner);
    await factory.member(project, author);
    await factory.member(project, colleague);
    task = await factory.task(project);
  });

  afterAll(async () => {
    await api.close();
  });

  it('records the current user as the author', async () => {
    const response = await as(api, author)('post', `/api/tasks/${task.id}/comments`).send({
      body: 'Calculation attached.',
    });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      body: 'Calculation attached.',
      author: { id: author.id },
    });
  });

  it('lets the author edit the comment and moves its update time', async () => {
    const comment = await factory.comment(task, {
      authorId: author.id,
      updatedAt: new Date('2026-01-01T00:00:00Z'),
    });

    const response = await as(api, author)('patch', `/api/comments/${comment.id}`).send({
      body: 'Calculation v2 attached.',
    });

    expect(response.status).toBe(200);
    expect(response.body.data.body).toBe('Calculation v2 attached.');
    expect(new Date(response.body.data.updatedAt).getTime()).toBeGreaterThan(
      comment.updatedAt.getTime(),
    );
  });

  it('refuses an edit by anyone but the author, even an owner', async () => {
    const comment = await factory.comment(task, { authorId: author.id });

    const response = await as(api, owner)('patch', `/api/comments/${comment.id}`).send({
      body: 'Rewritten',
    });

    expect(response.status).toBe(403);
  });

  it('lets a project owner delete the comment of someone else', async () => {
    const comment = await factory.comment(task, { authorId: author.id });

    const response = await as(api, owner)('delete', `/api/comments/${comment.id}`);

    expect(response.status).toBe(204);
  });

  it('refuses a plain member who tries to delete the comment of someone else', async () => {
    const comment = await factory.comment(task, { authorId: author.id });

    const response = await as(api, colleague)('delete', `/api/comments/${comment.id}`);

    expect(response.status).toBe(403);
  });

  it('hides a comment from a user who is not a member of the project', async () => {
    const comment = await factory.comment(task, { authorId: author.id });
    const outsider = await factory.user();

    const response = await as(api, outsider)('delete', `/api/comments/${comment.id}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('COMMENT_NOT_FOUND');
  });
});
