import type { User } from '../../domain/users/user.js';

export abstract class UserRepository {
  abstract findById(id: string): Promise<User | null>;
  abstract findByIds(ids: readonly string[]): Promise<User[]>;
  abstract findByEmail(email: string): Promise<User | null>;
}
