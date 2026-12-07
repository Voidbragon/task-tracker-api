import { Injectable } from '@nestjs/common';
import type { User } from '#domain/users/user.js';
import type { UserSummaryDto } from './user.dto.js';
import { UserRepository } from './user.repository.js';

export class UserSummaryLookup {
  constructor(private readonly users: ReadonlyMap<string, UserSummaryDto>) {}

  of(userId: string | null): UserSummaryDto | null {
    return userId === null ? null : (this.users.get(userId) ?? null);
  }
}

@Injectable()
export class UserSummaries {
  constructor(private readonly users: UserRepository) {}

  async load(userIds: readonly (string | null)[]): Promise<UserSummaryLookup> {
    const ids = new Set(userIds.filter((id) => id !== null));
    const users = ids.size === 0 ? [] : await this.users.findByIds([...ids]);
    const summaries = new Map(users.map((user) => [user.id, this.summaryOf(user)]));
    return new UserSummaryLookup(summaries);
  }

  summaryOf(user: User): UserSummaryDto {
    return { id: user.id, email: user.email, fullName: user.fullName };
  }
}
