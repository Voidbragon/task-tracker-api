import { ProjectRole } from '../../../domain/projects/project-role.js';
import { TaskStatus } from '../../../domain/tasks/task-status.js';

const users = {
  olena: '019b0000-0000-7000-8000-000000000001',
  taras: '019b0000-0000-7000-8000-000000000002',
  iryna: '019b0000-0000-7000-8000-000000000003',
};

const projects = {
  bridge: '019b0000-0000-7000-8000-000000000101',
  hvac: '019b0000-0000-7000-8000-000000000102',
};

const tasks = {
  loadCalculation: '019b0000-0000-7000-8000-000000000201',
  deckDrawings: '019b0000-0000-7000-8000-000000000202',
  soilSurvey: '019b0000-0000-7000-8000-000000000203',
  railingSpecification: '019b0000-0000-7000-8000-000000000204',
  ductLayout: '019b0000-0000-7000-8000-000000000205',
  chillerSelection: '019b0000-0000-7000-8000-000000000206',
};

export const demoData = {
  users: [
    { id: users.olena, email: 'olena.kovalenko@example.com', fullName: 'Olena Kovalenko' },
    { id: users.taras, email: 'taras.melnyk@example.com', fullName: 'Taras Melnyk' },
    { id: users.iryna, email: 'iryna.bondar@example.com', fullName: 'Iryna Bondar' },
  ],
  projects: [
    {
      id: projects.bridge,
      key: 'BRIDGE',
      name: 'Pedestrian bridge over the Dnipro embankment',
      description: 'Structural design and working drawings for a 120 m steel footbridge.',
    },
    {
      id: projects.hvac,
      key: 'HVAC',
      name: 'Office HVAC retrofit',
      description: null,
    },
  ],
  projectMembers: [
    { projectId: projects.bridge, userId: users.olena, role: ProjectRole.Owner },
    { projectId: projects.bridge, userId: users.taras, role: ProjectRole.Member },
    { projectId: projects.bridge, userId: users.iryna, role: ProjectRole.Member },
    { projectId: projects.hvac, userId: users.taras, role: ProjectRole.Owner },
    { projectId: projects.hvac, userId: users.olena, role: ProjectRole.Member },
  ],
  tasks: [
    {
      id: tasks.loadCalculation,
      projectId: projects.bridge,
      title: 'Verify the live load calculation for the main span',
      description: 'Recheck the crowd loading case against DBN V.1.2-15.',
      status: TaskStatus.InReview,
      assigneeId: users.taras,
      createdById: users.olena,
      dueDate: '2027-01-15',
    },
    {
      id: tasks.deckDrawings,
      projectId: projects.bridge,
      title: 'Issue deck plate working drawings',
      description: null,
      status: TaskStatus.InProgress,
      assigneeId: users.iryna,
      createdById: users.olena,
      dueDate: '2027-02-01',
    },
    {
      id: tasks.soilSurvey,
      projectId: projects.bridge,
      title: 'Collect the soil survey report from the contractor',
      description: null,
      status: TaskStatus.Done,
      assigneeId: users.olena,
      createdById: users.olena,
      dueDate: '2026-12-10',
    },
    {
      id: tasks.railingSpecification,
      projectId: projects.bridge,
      title: 'Draft the railing specification',
      description: 'Stainless steel, 1.2 m high, infill panels to be agreed with the architect.',
      status: TaskStatus.Todo,
      assigneeId: null,
      createdById: users.taras,
      dueDate: null,
    },
    {
      id: tasks.ductLayout,
      projectId: projects.hvac,
      title: 'Lay out supply ducts for the third floor',
      description: null,
      status: TaskStatus.InProgress,
      assigneeId: users.taras,
      createdById: users.taras,
      dueDate: '2027-01-20',
    },
    {
      id: tasks.chillerSelection,
      projectId: projects.hvac,
      title: 'Select the rooftop chiller',
      description: 'Compare three vendors by cooling capacity, noise level and delivery time.',
      status: TaskStatus.Todo,
      assigneeId: users.olena,
      createdById: users.taras,
      dueDate: '2027-03-05',
    },
  ],
  taskAttachments: [
    {
      id: '019b0000-0000-7000-8000-000000000301',
      taskId: tasks.loadCalculation,
      uploadedById: users.taras,
      name: 'main-span-load-calculation.pdf',
      slug: 'main-span-load-calculation-pdf',
      version: 1,
      metaData: {
        contentType: 'application/pdf',
        sizeBytes: 482_113,
        storageKey: `tasks/${tasks.loadCalculation}/main-span-load-calculation-pdf/1`,
      },
    },
    {
      id: '019b0000-0000-7000-8000-000000000302',
      taskId: tasks.deckDrawings,
      uploadedById: users.iryna,
      name: 'deck-plate-rev-b.dwg',
      slug: 'deck-plate-rev-b-dwg',
      version: 1,
      metaData: {
        contentType: 'image/vnd.dwg',
        sizeBytes: 3_904_512,
        storageKey: `tasks/${tasks.deckDrawings}/deck-plate-rev-b-dwg/1`,
      },
    },
  ],
  taskComments: [
    {
      id: '019b0000-0000-7000-8000-000000000401',
      taskId: tasks.loadCalculation,
      authorId: users.taras,
      body: 'The crowd loading case is governed by 5 kPa; calculation attached.',
    },
    {
      id: '019b0000-0000-7000-8000-000000000402',
      taskId: tasks.loadCalculation,
      authorId: users.olena,
      body: 'Please add the dynamic check for pedestrian-induced vibration before I sign it off.',
    },
    {
      id: '019b0000-0000-7000-8000-000000000403',
      taskId: tasks.deckDrawings,
      authorId: users.iryna,
      body: 'Revision B uploaded, weld details are on sheet 4.',
    },
  ],
};
