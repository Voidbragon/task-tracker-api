import type { AccessTokenDto, DemoLoginData } from './auth.dto.js';

export abstract class AbstractAuthService {
  abstract demoLogin(data: DemoLoginData): Promise<AccessTokenDto>;
}
