import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiVersionHeader } from '#api/common/api-version.js';
import { ApiErrors } from '#api/common/openapi.js';
import { Serialize } from '#api/common/serialize.decorator.js';
import { AbstractAuthService } from '#application/auth/abstract-auth.service.js';
import type { AccessTokenDto } from '#application/auth/auth.dto.js';
import { ErrorCode } from '#application/common/error-code.js';
import { AccessTokenSerializer } from './access-token.serializer.js';
import { DemoLoginRequest } from './auth.requests.js';

@ApiTags('Auth')
@ApiVersionHeader()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AbstractAuthService) {}

  @Post('demo-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get an access token for a seeded user',
    description: [
      'Demo sign-in by email only; a deployment turns it off with `DEMO_LOGIN_ENABLED=false`.',
      '',
      'Seeded users:',
      '- `olena.kovalenko@example.com` - owner of BRIDGE',
      '- `taras.melnyk@example.com` - owner of HVAC',
      '- `iryna.bondar@example.com` - member of BRIDGE',
    ].join('\n'),
  })
  @Serialize(AccessTokenSerializer, { description: 'A signed access token' })
  @ApiErrors(ErrorCode.ValidationFailed, ErrorCode.Forbidden, ErrorCode.UserNotFound)
  async demoLogin(@Body() body: DemoLoginRequest): Promise<AccessTokenDto> {
    return this.auth.demoLogin(body);
  }
}
