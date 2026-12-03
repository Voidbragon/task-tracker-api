import type { AccessTokenDto, DemoLoginData } from './auth.dto.js';

export abstract class AuthService {
  abstract demoLogin(data: DemoLoginData): Promise<AccessTokenDto>;
}
