import { NotImplementedError } from '../common/application-error.js';
import { ProjectService } from './project.service.js';

export class NotImplementedProjectService extends ProjectService {
  list(): never {
    throw new NotImplementedError('Listing projects');
  }

  create(): never {
    throw new NotImplementedError('Creating a project');
  }

  get(): never {
    throw new NotImplementedError('Reading a project');
  }

  update(): never {
    throw new NotImplementedError('Updating a project');
  }

  delete(): never {
    throw new NotImplementedError('Deleting a project');
  }
}
