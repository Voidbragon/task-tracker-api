import { DataSource } from 'typeorm';
import { ProjectRole } from '../../src/domain/projects/project-role.js';
import { as, startApi, type Api } from '../support/api.js';
import { Factory } from '../support/factory.js';
import { emptyDatabase } from '../support/persistence.js';

describe('Projects', () => {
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

  it('lists only the projects the user is a member of', async () => {
    const { project, member } = await factory.projectWithMember();
    await factory.project();

    const response = await as(api, member)('get', '/api/projects');

    expect(response.status).toBe(200);
    expect(response.body.data.map((item: { id: string }) => item.id)).toEqual([project.id]);
    expect(response.body.meta).toMatchObject({ total: 1 });
  });

  it('makes the creator the owner of the new project', async () => {
    const user = await factory.user();
    const call = as(api, user);
    const created = await call('post', '/api/projects').send({ key: 'BRIDGE', name: 'Bridge' });

    const members = await call('get', `/api/projects/${created.body.data.id}/members`);

    expect(created.status).toBe(201);
    expect(members.body.data).toMatchObject([{ user: { id: user.id }, role: 'owner' }]);
  });

  it('refuses a key another project already uses', async () => {
    await factory.project({ key: 'BRIDGE' });
    const user = await factory.user();

    const response = await as(api, user)('post', '/api/projects').send({
      key: 'BRIDGE',
      name: 'Another bridge',
    });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('PROJECT_KEY_TAKEN');
  });

  it('hides a project from a user who is not its member', async () => {
    const project = await factory.project();
    const outsider = await factory.user();

    const response = await as(api, outsider)('get', `/api/projects/${project.id}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('PROJECT_NOT_FOUND');
  });

  it('lets a plain member read the project but not change it', async () => {
    const { project, member } = await factory.projectWithMember();
    const call = as(api, member);

    const read = await call('get', `/api/projects/${project.id}`);
    const update = await call('patch', `/api/projects/${project.id}`).send({ name: 'Renamed' });

    expect(read.status).toBe(200);
    expect(update.status).toBe(403);
    expect(update.body.error.code).toBe('FORBIDDEN');
  });

  it('lets an owner change and delete the project', async () => {
    const project = await factory.project();
    const owner = await factory.user();
    await factory.member(project, owner, ProjectRole.Owner);
    const call = as(api, owner);

    const update = await call('patch', `/api/projects/${project.id}`).send({ description: null });
    const removal = await call('delete', `/api/projects/${project.id}`);
    const read = await call('get', `/api/projects/${project.id}`);

    expect(update.status).toBe(200);
    expect(removal.status).toBe(204);
    expect(read.status).toBe(404);
  });
});
