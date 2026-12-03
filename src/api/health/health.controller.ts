import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrors } from '#api/common/openapi.js';
import { Serialize } from '#api/common/serialize.decorator.js';
import { ErrorCode } from '#application/common/error-code.js';
import { ReadinessProbe } from '#application/health/readiness-probe.js';
import { HealthSerializer } from './health.serializer.js';

@ApiTags('Service')
@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(private readonly readiness: ReadinessProbe) {}

  @Get()
  @ApiOperation({
    summary: 'Check that the API can serve requests',
    description:
      'Public: needs no token and no version header. Answers 200 once the database is reachable.',
  })
  @Serialize(HealthSerializer, { description: 'The API is ready' })
  @ApiErrors(ErrorCode.ServiceUnavailable)
  async checkHealth(): Promise<HealthSerializer> {
    await this.readiness.check();
    return new HealthSerializer();
  }
}
