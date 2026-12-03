import { NestFactory } from '@nestjs/core';
import { configureHttpApplication } from './api/configure-http-application.js';
import { AppModule } from './app.module.js';
import { AppConfig } from './config/app.config.js';

const app = await NestFactory.create(AppModule);
configureHttpApplication(app);
app.enableShutdownHooks();
await app.listen(app.get(AppConfig).port);
