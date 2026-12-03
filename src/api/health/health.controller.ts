import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ErrorCode } from '../../application/common/error-code.js';
import { ReadinessProbe } from '../../application/health/readiness-probe.js';
import { DataResponse } from '../common/envelope.js';
import { ApiData, ApiErrors } from '../common/openapi.js';
import { HealthSerializer } from './health.serializer.js';

@ApiTags('Service')
@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(private readonly readiness: ReadinessProbe) {}

  @Get()
  @ApiOperation({
    summary: 'Check that the API can serve requests',
    description:
      'Public and unversioned: needs neither a token nor the version header. Answers 200 once the API is up and its database is reachable.',
  })
  @ApiData(HealthSerializer, { description: 'The API is ready' })
  @ApiErrors(ErrorCode.ServiceUnavailable)
  async checkHealth(): Promise<DataResponse<HealthSerializer>> {
    await this.readiness.check();
    return new DataResponse(new HealthSerializer());
  }
}
