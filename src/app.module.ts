import { Module } from '@nestjs/common';
import { ApiModule } from './api/api.module.js';
import { ConfigurationModule } from './config/configuration.module.js';
import { InfrastructureModule } from './infrastructure/infrastructure.module.js';

@Module({
  imports: [ConfigurationModule, InfrastructureModule, ApiModule],
})
export class AppModule {}
