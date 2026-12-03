import { Global, Module } from '@nestjs/common';
import { AppConfig } from './app.config.js';
import { DatabaseConfig } from './database.config.js';
import { loadEnvironment } from './environment.js';
import { StorageConfig } from './storage.config.js';

@Global()
@Module({
  providers: [
    { provide: AppConfig, useFactory: () => AppConfig.fromEnvironment(loadEnvironment()) },
    {
      provide: DatabaseConfig,
      useFactory: () => DatabaseConfig.fromEnvironment(loadEnvironment()),
    },
    {
      provide: StorageConfig,
      useFactory: () => StorageConfig.fromEnvironment(loadEnvironment()),
    },
  ],
  exports: [AppConfig, DatabaseConfig, StorageConfig],
})
export class ConfigurationModule {}
