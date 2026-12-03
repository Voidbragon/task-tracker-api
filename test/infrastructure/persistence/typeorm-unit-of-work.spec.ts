import { ErrorCode } from '../../../src/application/common/error-code.js';
import { UnitOfWork } from '../../../src/application/common/unit-of-work.js';
import { ProjectMemberRepository } from '../../../src/application/projects/project-member.repository.js';
import { ProjectRepository } from '../../../src/application/projects/project.repository.js';
import { ProjectRole } from '../../../src/domain/projects/project-role.js';
import { ProjectMemberEntity } from '../../../src/infrastructure/persistence/entities/project-member.entity.js';
import { ProjectEntity } from '../../../src/infrastructure/persistence/entities/project.entity.js';
import { errorCodeOf } from '../../support/application-error.js';
import { Factory } from '../../support/factory.js';
import { emptyDatabase, startPersistence, type Persistence } from '../../support/persistence.js';

describe('TypeOrmUnitOfWork', () => {
  const missingUserId = '019b0000-0000-7000-8000-00000000ffff';
  let persistence: Persistence;
  let unitOfWork: UnitOfWork;
  let projects: ProjectRepository;
  let members: ProjectMemberRepository;
  let factory: Factory;

  beforeAll(async () => {
    persistence = await startPersistence();
    unitOfWork = persistence.module.get(UnitOfWork);
    projects = persistence.module.get(ProjectRepository);
    members = persistence.module.get(ProjectMemberRepository);
    factory = new Factory(persistence.dataSource);
  });

  beforeEach(async () => {
    await emptyDatabase(persistence.dataSource);
  });

  afterAll(async () => {
    await persistence.module.close();
  });

  function createProjectOwnedBy(userId: string): Promise<void> {
    return unitOfWork.run(async () => {
      const project = await projects.create({ key: 'BRIDGE', name: 'Bridge', description: null });
      await members.add({ projectId: project.id, userId, role: ProjectRole.Owner });
    });
  }

  it('keeps the writes of every repository when the work completes', async () => {
    const owner = await factory.user();

    await createProjectOwnedBy(owner.id);

    const manager = persistence.dataSource.manager;
    const project = await manager.findOneByOrFail(ProjectEntity, { key: 'BRIDGE' });
    const owners = await manager.findBy(ProjectMemberEntity, { projectId: project.id });
    expect(owners).toMatchObject([{ userId: owner.id, role: ProjectRole.Owner }]);
  });

  it('undoes the writes of every repository when the work fails', async () => {
    const code = await errorCodeOf(createProjectOwnedBy(missingUserId));

    const projectCount = await persistence.dataSource.manager.count(ProjectEntity);
    expect(code).toBe(ErrorCode.UserNotFound);
    expect(projectCount).toBe(0);
  });
});
