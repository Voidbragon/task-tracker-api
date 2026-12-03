import type { Request } from 'express';
import type { Actor } from '../../application/common/actor.js';

export interface AuthenticatedRequest extends Request {
  actor: Actor;
}
