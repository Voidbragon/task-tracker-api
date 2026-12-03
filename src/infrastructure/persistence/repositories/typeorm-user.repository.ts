import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import { In, type Repository } from 'typeorm';
import { UserRepository } from '#application/users/user.repository.js';
import type { User } from '#domain/users/user.js';
import { UserEntity } from '#infrastructure/persistence/entities/user.entity.js';

@Injectable()
export class TypeOrmUserRepository extends UserRepository {
  constructor(private readonly transactions: TransactionHost<TransactionalAdapterTypeOrm>) {
    super();
  }

  private get users(): Repository<UserEntity> {
    return this.transactions.tx.getRepository(UserEntity);
  }

  findById(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  async findByIds(ids: readonly string[]): Promise<User[]> {
    if (ids.length === 0) {
      return [];
    }
    const users = await this.users.findBy({ id: In([...ids]) });
    return users;
  }

  findByEmail(email: string): Promise<User | null> {
    return this.users.findOneBy({ email });
  }
}
