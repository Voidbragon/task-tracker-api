import { DataSource } from 'typeorm';
import { ProjectRole } from '../../src/domain/projects/project-role.js';
import type { ProjectEntity } from '../../src/infrastructure/persistence/entities/project.entity.js';
import type { UserEntity } from '../../src/infrastructure/persistence/entities/user.entity.js';
import { as, startApi, type Api } from '../support/api.js';
import { Factory } from '../support/factory.js';
import { emptyDatabase } from '../support/persistence.js';

describe('Project members', () => {
  let api: Api;
  let factory: Factory;
  let project: ProjectEntity;
  let owner: UserEntity;
  let member: UserEntity;

  beforeAll(async () => {
    api = await startApi();
    factory = new Factory(api.get(DataSource));
  });

  beforeEach(async () => {
    await emptyDatabase(api.get(DataSource));
    project = await factory.project();
    owner = await factory.user();
    member = await factory.user();
    await factory.member(project, owner, ProjectRole.Owner);
    await factory.member(project, member);
  });

  afterAll(async () => {
    await api.close();
  });

  function membersPath(userId = ''): string {
    return `/api/projects/${project.id}/members${userId === '' ? '' : `/${userId}`}`;
  }

  it('lets an owner add a user by email', async () => {
    const newcomer = await factory.user();

    const response = await as(api, owner)('post', membersPath()).send({
      email: newcomer.email,
      role: 'member',
    });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ user: { id: newcomer.id }, role: 'member' });
  });

  it('refuses to add an email no user has', async () => {
    const response = await as(api, owner)('post', membersPath()).send({
      email: 'nobody@example.com',
      role: 'member',
    });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('USER_NOT_FOUND');
  });

  it('refuses to add a user who is already a member', async () => {
    const response = await as(api, owner)('post', membersPath()).send({
      email: member.email,
      role: 'member',
    });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('PROJECT_MEMBER_EXISTS');
  });

  it('refuses a plain member who tries to add someone', async () => {
    const newcomer = await factory.user();

    const response = await as(api, member)('post', membersPath()).send({
      email: newcomer.email,
      role: 'member',
    });

    expect(response.status).toBe(403);
  });

  it('refuses to demote the last owner', async () => {
    const response = await as(api, owner)('patch', membersPath(owner.id)).send({ role: 'member' });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('LAST_PROJECT_OWNER');
  });

  it('demotes an owner when another owner remains', async () => {
    const call = as(api, owner);
    await call('patch', membersPath(member.id)).send({ role: 'owner' });

    const response = await call('patch', membersPath(owner.id)).send({ role: 'member' });

    expect(response.status).toBe(200);
    expect(response.body.data.role).toBe('member');
  });

  it('lets a member leave the project', async () => {
    const response = await as(api, member)('delete', membersPath(member.id));

    expect(response.status).toBe(204);
  });

  it('refuses a plain member who tries to remove someone else', async () => {
    const response = await as(api, member)('delete', membersPath(owner.id));

    expect(response.status).toBe(403);
  });

  it('refuses to let the last owner leave', async () => {
    const response = await as(api, owner)('delete', membersPath(owner.id));

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('LAST_PROJECT_OWNER');
  });

  it('leaves the tasks of a removed member in the project without an assignee', async () => {
    const task = await factory.task(project, { assigneeId: member.id });
    const call = as(api, owner);
    await call('delete', membersPath(member.id));

    const response = await call('get', `/api/tasks/${task.id}`);

    expect(response.status).toBe(200);
    expect(response.body.data.assignee).toBeNull();
  });
});
