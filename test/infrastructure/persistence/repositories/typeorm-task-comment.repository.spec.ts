import { TaskCommentRepository } from '../../../../src/application/comments/task-comment.repository.js';
import { ErrorCode } from '../../../../src/application/common/error-code.js';
import { UserEntity } from '../../../../src/infrastructure/persistence/entities/user.entity.js';
import { errorCodeOf } from '../../../support/application-error.js';
import { Factory } from '../../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../../support/persistence.js';

describe('TypeOrmTaskCommentRepository', () => {
  let persistence: Persistence;
  let comments: TaskCommentRepository;
  let factory: Factory;

  beforeAll(async () => {
    persistence = await startPersistence();
    comments = persistence.module.get(TaskCommentRepository);
    factory = new Factory(persistence.dataSource);
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  it('pages the comments of the task from the oldest to the newest', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const other = await factory.task(project);
    await factory.comment(task, { body: 'First', createdAt: new Date('2027-01-01T10:00:00Z') });
    await factory.comment(task, { body: 'Third', createdAt: new Date('2027-01-03T10:00:00Z') });
    await factory.comment(task, { body: 'Second', createdAt: new Date('2027-01-02T10:00:00Z') });
    await factory.comment(other, { body: 'Elsewhere' });

    const firstPage = await comments.findPageByTask(task.id, { page: 1, perPage: 2 });
    const secondPage = await comments.findPageByTask(task.id, { page: 2, perPage: 2 });

    expect(firstPage.items.map((comment) => comment.body)).toEqual(['First', 'Second']);
    expect(secondPage.items.map((comment) => comment.body)).toEqual(['Third']);
    expect(firstPage.total).toBe(3);
  });

  it('refuses a comment on a task that does not exist', async () => {
    const code = await errorCodeOf(
      comments.create({
        taskId: '019b0000-0000-7000-8000-00000000ffff',
        authorId: null,
        body: 'Looks good',
      }),
    );

    expect(code).toBe(ErrorCode.TaskNotFound);
  });

  it('replaces the body of a comment', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const comment = await factory.comment(task, { body: 'Draft' });

    const updated = await comments.updateBody(comment.id, 'Final wording');

    expect(updated).toMatchObject({ id: comment.id, body: 'Final wording' });
  });

  it('keeps a comment without an author when its author is deleted', async () => {
    const project = await factory.project();
    const task = await factory.task(project);
    const author = await factory.user();
    const comment = await factory.comment(task, { authorId: author.id });

    await persistence.dataSource.manager.delete(UserEntity, { id: author.id });

    const stored = await comments.findById(comment.id);
    expect(stored).toMatchObject({ id: comment.id, authorId: null });
  });
});
