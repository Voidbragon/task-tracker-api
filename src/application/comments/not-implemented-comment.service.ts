import { NotImplementedError } from '../common/application-error.js';
import { CommentService } from './comment.service.js';

export class NotImplementedCommentService extends CommentService {
  list(): never {
    throw new NotImplementedError('Listing comments');
  }

  create(): never {
    throw new NotImplementedError('Creating a comment');
  }

  update(): never {
    throw new NotImplementedError('Updating a comment');
  }

  delete(): never {
    throw new NotImplementedError('Deleting a comment');
  }
}
