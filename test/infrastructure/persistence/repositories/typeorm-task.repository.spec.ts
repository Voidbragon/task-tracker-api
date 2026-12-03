import { TaskRepository } from '../../../../src/application/tasks/task.repository.js';
import { TaskStatus } from '../../../../src/domain/tasks/task-status.js';
import { TaskEntity } from '../../../../src/infrastructure/persistence/entities/task.entity.js';
import { UserEntity } from '../../../../src/infrastructure/persistence/entities/user.entity.js';
import { violatedConstraintOf } from '../../../support/constraint-violation.js';
import { Factory } from '../../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../../support/persistence.js';

describe('TypeOrmTaskRepository', () => {
  let persistence: Persistence;
  let tasks: TaskRepository;
  let factory: Factory;

  beforeAll(async () => {
    persistence = await startPersistence();
    tasks = persistence.module.get(TaskRepository);
    factory = new Factory(persistence.dataSource);
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  describe('create', () => {
    it('stores a task assigned to a member of the project', async () => {
      const { project, member } = await factory.projectWithMember();

      const task = await tasks.create({
        projectId: project.id,
        title: 'Verify the load calculation',
        description: null,
        status: TaskStatus.Todo,
        assigneeId: member.id,
        createdById: member.id,
        dueDate: '2027-01-15',
      });

      expect(task).toMatchObject({
        projectId: project.id,
        status: TaskStatus.Todo,
        assigneeId: member.id,
        dueDate: '2027-01-15',
      });
    });

    it('refuses an assignee who is not a member of the project and stores nothing', async () => {
      const project = await factory.project();
      const outsider = await factory.user();

      const constraint = await violatedConstraintOf(
        tasks.create({
          projectId: project.id,
          title: 'Verify the load calculation',
          description: null,
          status: TaskStatus.Todo,
          assigneeId: outsider.id,
          createdById: null,
          dueDate: null,
        }),
      );

      const stored = await persistence.dataSource.manager.count(TaskEntity);
      expect(constraint).toBe('tasks_project_id_assignee_id_foreign');
      expect(stored).toBe(0);
    });

    it('refuses a project that does not exist', async () => {
      const constraint = await violatedConstraintOf(
        tasks.create({
          projectId: '019b0000-0000-7000-8000-00000000ffff',
          title: 'Verify the load calculation',
          description: null,
          status: TaskStatus.Todo,
          assigneeId: null,
          createdById: null,
          dueDate: null,
        }),
      );

      expect(constraint).toBe('tasks_project_id_foreign');
    });
  });

  describe('findPage', () => {
    it('sorts by deadline, earliest first, and puts tasks without a deadline last', async () => {
      const project = await factory.project();
      await factory.task(project, { title: 'No deadline', dueDate: null });
      await factory.task(project, { title: 'March', dueDate: '2027-03-01' });
      await factory.task(project, { title: 'January', dueDate: '2027-01-01' });

      const page = await tasks.findPage({ projectId: project.id }, { page: 1, perPage: 10 });

      expect(page.items.map((task) => task.title)).toEqual(['January', 'March', 'No deadline']);
    });

    it('returns only the tasks of the project that match every given filter', async () => {
      const { project, member } = await factory.projectWithMember();
      const other = await factory.project();
      const match = await factory.task(project, {
        status: TaskStatus.InProgress,
        assigneeId: member.id,
      });
      await factory.task(project, { status: TaskStatus.Done, assigneeId: member.id });
      await factory.task(project, { status: TaskStatus.InProgress, assigneeId: null });
      await factory.task(other, { status: TaskStatus.InProgress });

      const page = await tasks.findPage(
        { projectId: project.id, status: TaskStatus.InProgress, assigneeId: member.id },
        { page: 1, perPage: 10 },
      );

      expect(page.items.map((task) => task.id)).toEqual([match.id]);
      expect(page.total).toBe(1);
    });

    it('keeps a task due the day before dueBefore and drops one due on that day', async () => {
      const project = await factory.project();
      const dayBefore = await factory.task(project, { dueDate: '2027-01-31' });
      await factory.task(project, { dueDate: '2027-02-01' });
      await factory.task(project, { dueDate: null });

      const page = await tasks.findPage(
        { projectId: project.id, dueBefore: '2027-02-01' },
        { page: 1, perPage: 10 },
      );

      expect(page.items.map((task) => task.id)).toEqual([dayBefore.id]);
    });

    it('returns the requested page and the total across pages', async () => {
      const project = await factory.project();
      await factory.task(project, { title: 'First', dueDate: '2027-01-01' });
      await factory.task(project, { title: 'Second', dueDate: '2027-01-02' });
      await factory.task(project, { title: 'Third', dueDate: '2027-01-03' });

      const page = await tasks.findPage({ projectId: project.id }, { page: 2, perPage: 2 });

      expect(page.items.map((task) => task.title)).toEqual(['Third']);
      expect(page).toMatchObject({ total: 3, page: 2, perPage: 2 });
    });
  });

  describe('update', () => {
    it('changes only the fields that are given', async () => {
      const { project, member } = await factory.projectWithMember();
      const task = await factory.task(project, { assigneeId: member.id, dueDate: '2027-01-15' });

      const updated = await tasks.update(task.id, { status: TaskStatus.Done });

      expect(updated).toMatchObject({
        status: TaskStatus.Done,
        assigneeId: member.id,
        dueDate: '2027-01-15',
      });
    });

    it('unassigns the task when the assignee is set to null', async () => {
      const { project, member } = await factory.projectWithMember();
      const task = await factory.task(project, { assigneeId: member.id });

      const updated = await tasks.update(task.id, { assigneeId: null });

      expect(updated?.assigneeId).toBeNull();
    });

    it('refuses to assign the task to a user who is not a member and keeps the assignee', async () => {
      const { project, member } = await factory.projectWithMember();
      const outsider = await factory.user();
      const task = await factory.task(project, { assigneeId: member.id });

      const constraint = await violatedConstraintOf(
        tasks.update(task.id, { assigneeId: outsider.id }),
      );

      const stored = await tasks.findById(task.id);
      expect(constraint).toBe('tasks_project_id_assignee_id_foreign');
      expect(stored?.assigneeId).toBe(member.id);
    });

    it('returns null for a task that does not exist', async () => {
      const updated = await tasks.update('019b0000-0000-7000-8000-00000000ffff', {
        status: TaskStatus.Done,
      });

      expect(updated).toBeNull();
    });
  });

  describe('when the user who created a task is deleted', () => {
    it('keeps the task without a creator', async () => {
      const project = await factory.project();
      const creator = await factory.user();
      const task = await factory.task(project, { createdById: creator.id });

      await persistence.dataSource.manager.delete(UserEntity, { id: creator.id });

      const stored = await tasks.findById(task.id);
      expect(stored).toMatchObject({ id: task.id, createdById: null });
    });
  });
});
