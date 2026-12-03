import { ErrorCode } from '../../../../src/application/common/error-code.js';
import { ProjectMemberRepository } from '../../../../src/application/projects/project-member.repository.js';
import { ProjectRole } from '../../../../src/domain/projects/project-role.js';
import { TaskEntity } from '../../../../src/infrastructure/persistence/entities/task.entity.js';
import { errorCodeOf } from '../../../support/application-error.js';
import { Factory } from '../../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../../support/persistence.js';

describe('TypeOrmProjectMemberRepository', () => {
  let persistence: Persistence;
  let members: ProjectMemberRepository;
  let factory: Factory;

  beforeAll(async () => {
    persistence = await startPersistence();
    members = persistence.module.get(ProjectMemberRepository);
    factory = new Factory(persistence.dataSource);
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  describe('add', () => {
    it('adds the user to the project in the given role', async () => {
      const project = await factory.project();
      const user = await factory.user();

      const member = await members.add({
        projectId: project.id,
        userId: user.id,
        role: ProjectRole.Member,
      });

      expect(member).toMatchObject({
        projectId: project.id,
        userId: user.id,
        role: ProjectRole.Member,
      });
    });

    it('refuses a user who is already a member and keeps the existing role', async () => {
      const project = await factory.project();
      const user = await factory.user();
      await factory.member(project, user, ProjectRole.Owner);

      const code = await errorCodeOf(
        members.add({ projectId: project.id, userId: user.id, role: ProjectRole.Member }),
      );

      const existing = await members.find(project.id, user.id);
      expect(code).toBe(ErrorCode.ProjectMemberExists);
      expect(existing?.role).toBe(ProjectRole.Owner);
    });

    it('refuses a user who does not exist', async () => {
      const project = await factory.project();

      const code = await errorCodeOf(
        members.add({
          projectId: project.id,
          userId: '019b0000-0000-7000-8000-00000000ffff',
          role: ProjectRole.Member,
        }),
      );

      expect(code).toBe(ErrorCode.UserNotFound);
    });
  });

  describe('countByRole', () => {
    it('counts the members of one project in one role', async () => {
      const project = await factory.project();
      const other = await factory.project();
      const owner = await factory.user();
      const engineer = await factory.user();
      await factory.member(project, owner, ProjectRole.Owner);
      await factory.member(project, engineer, ProjectRole.Member);
      await factory.member(other, engineer, ProjectRole.Owner);

      const owners = await members.countByRole(project.id, ProjectRole.Owner);

      expect(owners).toBe(1);
    });
  });

  describe('changeRole', () => {
    it('changes the role of a member', async () => {
      const { project, member } = await factory.projectWithMember();

      const changed = await members.changeRole(project.id, member.id, ProjectRole.Owner);

      expect(changed?.role).toBe(ProjectRole.Owner);
    });

    it('returns null for a user who is not a member', async () => {
      const project = await factory.project();
      const outsider = await factory.user();

      const changed = await members.changeRole(project.id, outsider.id, ProjectRole.Owner);

      expect(changed).toBeNull();
    });
  });

  describe('remove', () => {
    it('unassigns the tasks of the removed member in that project and keeps them', async () => {
      const { project, member } = await factory.projectWithMember();
      const other = await factory.project();
      await factory.member(other, member);
      const task = await factory.task(project, { assigneeId: member.id });
      const otherTask = await factory.task(other, { assigneeId: member.id });

      const removed = await members.remove(project.id, member.id);

      const manager = persistence.dataSource.manager;
      const unassigned = await manager.findOneByOrFail(TaskEntity, { id: task.id });
      const untouched = await manager.findOneByOrFail(TaskEntity, { id: otherTask.id });
      expect(removed).toBe(true);
      expect(unassigned.assigneeId).toBeNull();
      expect(untouched.assigneeId).toBe(member.id);
    });
  });
});
