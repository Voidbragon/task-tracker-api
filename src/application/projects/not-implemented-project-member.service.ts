import { NotImplementedError } from '../common/application-error.js';
import { ProjectMemberService } from './project-member.service.js';

export class NotImplementedProjectMemberService extends ProjectMemberService {
  list(): never {
    throw new NotImplementedError('Listing project members');
  }

  add(): never {
    throw new NotImplementedError('Adding a project member');
  }

  changeRole(): never {
    throw new NotImplementedError('Changing a project member role');
  }

  remove(): never {
    throw new NotImplementedError('Removing a project member');
  }
}
