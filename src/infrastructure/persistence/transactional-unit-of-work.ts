import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import { UnitOfWork } from '../../application/common/unit-of-work.js';

@Injectable()
export class TransactionalUnitOfWork extends UnitOfWork {
  constructor(private readonly transactions: TransactionHost<TransactionalAdapterTypeOrm>) {
    super();
  }

  run<T>(work: () => Promise<T>): Promise<T> {
    return this.transactions.withTransaction(work);
  }
}
