import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ErrorCode } from '../../application/common/error-code.js';
import { ReadinessProbe } from '../../application/health/readiness-probe.js';
import { DataResponse } from '../common/envelope.js';
import { ApiData, ApiErrors } from '../common/openapi.js';
import { HealthResponse } from './health.response.js';

@ApiTags('Service')
@Controller('health')
export class HealthController {
  constructor(private readonly readiness: ReadinessProbe) {}

  @Get()
  @ApiOperation({
    summary: 'Check that the API can serve requests',
    description: 'Public. Answers 200 once the API is up and its database is reachable.',
  })
  @ApiData(HealthResponse, { description: 'The API is ready' })
  @ApiErrors(ErrorCode.ServiceUnavailable)
  async checkHealth(): Promise<DataResponse<HealthResponse>> {
    await this.readiness.check();
    return new DataResponse(new HealthResponse());
  }
}
