import type { Actor } from '#application/common/actor.js';

export abstract class Authenticator {
  abstract authenticate(accessToken: string): Promise<Actor>;
}
