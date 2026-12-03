import { ErrorCode } from '../../../../src/application/common/error-code.js';
import { ProjectRepository } from '../../../../src/application/projects/project.repository.js';
import { ProjectMemberEntity } from '../../../../src/infrastructure/persistence/entities/project-member.entity.js';
import { ProjectEntity } from '../../../../src/infrastructure/persistence/entities/project.entity.js';
import { TaskCommentEntity } from '../../../../src/infrastructure/persistence/entities/task-comment.entity.js';
import { TaskEntity } from '../../../../src/infrastructure/persistence/entities/task.entity.js';
import { errorCodeOf } from '../../../support/application-error.js';
import { Factory } from '../../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../../support/persistence.js';

describe('TypeOrmProjectRepository', () => {
  let persistence: Persistence;
  let projects: ProjectRepository;
  let factory: Factory;

  beforeAll(async () => {
    persistence = await startPersistence();
    projects = persistence.module.get(ProjectRepository);
    factory = new Factory(persistence.dataSource);
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  describe('create', () => {
    it('stores the project under a time-ordered UUIDv7 id', async () => {
      const project = await projects.create({
        key: 'BRIDGE',
        name: 'Pedestrian bridge',
        description: null,
      });

      const stored = await persistence.dataSource.manager.findOneByOrFail(ProjectEntity, {
        id: project.id,
      });
      expect(stored).toMatchObject({ key: 'BRIDGE', name: 'Pedestrian bridge', description: null });
      expect(project.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
    });

    it('refuses a key another project already uses', async () => {
      await factory.project({ key: 'BRIDGE' });

      const code = await errorCodeOf(
        projects.create({ key: 'BRIDGE', name: 'Second bridge', description: null }),
      );

      const stored = await persistence.dataSource.manager.countBy(ProjectEntity, { key: 'BRIDGE' });
      expect(code).toBe(ErrorCode.ProjectKeyTaken);
      expect(stored).toBe(1);
    });
  });

  describe('findPageByMember', () => {
    it('returns only the projects of the member, sorted by name, with the total across pages', async () => {
      const member = await factory.user();
      const outsider = await factory.user();
      const tunnel = await factory.project({ name: 'Tunnel' });
      const bridge = await factory.project({ name: 'Bridge' });
      const dam = await factory.project({ name: 'Dam' });
      const foreign = await factory.project({ name: 'Airport' });
      await factory.member(tunnel, member);
      await factory.member(bridge, member);
      await factory.member(dam, member);
      await factory.member(foreign, outsider);

      const firstPage = await projects.findPageByMember(member.id, { page: 1, perPage: 2 });
      const secondPage = await projects.findPageByMember(member.id, { page: 2, perPage: 2 });

      expect(firstPage.items.map((project) => project.name)).toEqual(['Bridge', 'Dam']);
      expect(secondPage.items.map((project) => project.name)).toEqual(['Tunnel']);
      expect(firstPage.total).toBe(3);
    });
  });

  describe('update', () => {
    it('changes only the fields that are given', async () => {
      const project = await factory.project({ name: 'Bridge', description: 'Steel footbridge' });

      const updated = await projects.update(project.id, { name: 'Footbridge' });

      expect(updated).toMatchObject({ name: 'Footbridge', description: 'Steel footbridge' });
    });

    it('clears a field that is set to null', async () => {
      const project = await factory.project({ description: 'Steel footbridge' });

      const updated = await projects.update(project.id, { description: null });

      expect(updated).toMatchObject({ name: project.name, description: null });
    });

    it('returns the project unchanged when no field is given', async () => {
      const project = await factory.project({ name: 'Bridge' });

      const updated = await projects.update(project.id, {});

      expect(updated).toMatchObject({ name: 'Bridge', updatedAt: project.updatedAt });
    });

    it('returns null for a project that does not exist', async () => {
      const updated = await projects.update('019b0000-0000-7000-8000-00000000ffff', {
        name: 'Footbridge',
      });

      expect(updated).toBeNull();
    });
  });

  describe('delete', () => {
    it('removes the project together with its members, tasks and comments', async () => {
      const { project } = await factory.projectWithMember();
      const task = await factory.task(project);
      await factory.comment(task);
      const other = await factory.project();
      const otherTask = await factory.task(other);

      const deleted = await projects.delete(project.id);

      const manager = persistence.dataSource.manager;
      const members = await manager.countBy(ProjectMemberEntity, { projectId: project.id });
      const tasks = await manager.find(TaskEntity);
      const comments = await manager.count(TaskCommentEntity);
      expect(deleted).toBe(true);
      expect(members).toBe(0);
      expect(tasks.map((remaining) => remaining.id)).toEqual([otherTask.id]);
      expect(comments).toBe(0);
    });

    it('reports that nothing was deleted for a project that does not exist', async () => {
      const deleted = await projects.delete('019b0000-0000-7000-8000-00000000ffff');

      expect(deleted).toBe(false);
    });
  });
});
