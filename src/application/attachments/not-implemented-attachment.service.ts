import { NotImplementedError } from '../common/application-error.js';
import { AttachmentService } from './attachment.service.js';

export class NotImplementedAttachmentService extends AttachmentService {
  list(): never {
    throw new NotImplementedError('Listing attachments');
  }

  upload(): never {
    throw new NotImplementedError('Uploading an attachment');
  }

  delete(): never {
    throw new NotImplementedError('Deleting an attachment');
  }
}
