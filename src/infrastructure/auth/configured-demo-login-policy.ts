import { Injectable } from '@nestjs/common';
import { DemoLoginPolicy } from '../../application/auth/demo-login-policy.js';
import { AuthConfig } from '../../config/auth.config.js';

@Injectable()
export class ConfiguredDemoLoginPolicy extends DemoLoginPolicy {
  constructor(private readonly config: AuthConfig) {
    super();
  }

  isEnabled(): boolean {
    return this.config.demoLoginEnabled;
  }
}
