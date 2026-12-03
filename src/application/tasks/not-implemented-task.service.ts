import { NotImplementedError } from '../common/application-error.js';
import { TaskService } from './task.service.js';

export class NotImplementedTaskService extends TaskService {
  list(): never {
    throw new NotImplementedError('Listing tasks');
  }

  create(): never {
    throw new NotImplementedError('Creating a task');
  }

  get(): never {
    throw new NotImplementedError('Reading a task');
  }

  update(): never {
    throw new NotImplementedError('Updating a task');
  }

  delete(): never {
    throw new NotImplementedError('Deleting a task');
  }
}
