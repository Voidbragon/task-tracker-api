import { Injectable } from '@nestjs/common';
import { In, type Repository } from 'typeorm';
import { UserRepository } from '../../../application/users/user.repository.js';
import type { User } from '../../../domain/users/user.js';
import { UserEntity } from '../entities/user.entity.js';
import { TypeOrmUnitOfWork } from '../typeorm-unit-of-work.js';

@Injectable()
export class TypeOrmUserRepository extends UserRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {
    super();
  }

  private get users(): Repository<UserEntity> {
    return this.unitOfWork.manager.getRepository(UserEntity);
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
