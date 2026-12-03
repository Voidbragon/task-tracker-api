import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ApplicationError } from '../../application/common/application-error.js';
import { ErrorCode } from '../../application/common/error-code.js';
import { ReadinessProbe } from '../../application/health/readiness-probe.js';

@Injectable()
export class DatabaseReadinessProbe extends ReadinessProbe {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  async check(): Promise<void> {
    try {
      await this.dataSource.query('SELECT 1');
    } catch (error) {
      throw new ApplicationError(ErrorCode.ServiceUnavailable, 'The database is not reachable', {
        cause: error,
      });
    }
  }
}
