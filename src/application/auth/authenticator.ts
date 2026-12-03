import type { Actor } from '../common/actor.js';

export abstract class Authenticator {
  abstract authenticate(accessToken: string): Promise<Actor>;
}
