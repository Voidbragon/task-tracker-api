import { NotImplementedError } from '../common/application-error.js';
import { Authenticator } from './authenticator.js';

export class NotImplementedAuthenticator extends Authenticator {
  authenticate(): never {
    throw new NotImplementedError('Access token verification');
  }
}
