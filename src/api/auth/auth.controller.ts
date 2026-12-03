import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AccessTokenDto } from '../../application/auth/auth.dto.js';
import { AuthService } from '../../application/auth/auth.service.js';
import { ErrorCode } from '../../application/common/error-code.js';
import { ApiVersionHeader } from '../common/api-version.js';
import { DataResponse } from '../common/envelope.js';
import { ApiData, ApiErrors } from '../common/openapi.js';
import { AccessTokenSerializer } from './access-token.serializer.js';
import { DemoLoginRequest } from './auth.requests.js';

@ApiTags('Auth')
@ApiVersionHeader()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('demo-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get an access token for a seeded user',
    description:
      'Demo sign-in by email only, for trying the API; a deployment turns it off with `DEMO_LOGIN_ENABLED=false`. Seeded users: `olena.kovalenko@example.com` (owner of BRIDGE), `taras.melnyk@example.com` (owner of HVAC), `iryna.bondar@example.com` (member of BRIDGE).',
  })
  @ApiData(AccessTokenSerializer, { description: 'A signed access token' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.Forbidden, ErrorCode.UserNotFound)
  async demoLogin(@Body() body: DemoLoginRequest): Promise<DataResponse<AccessTokenDto>> {
    const token = await this.auth.demoLogin(body);
    return new DataResponse(token);
  }
}
