import type { INestApplication } from '@nestjs/common';
import { AppConfig } from '../config/app.config.js';
import { serveOpenApiDocument } from './openapi-document.js';

export function configureHttpApplication(app: INestApplication): void {
  const config = app.get(AppConfig);
  app.setGlobalPrefix('api/v1');
  app.useSecurityHeaders();
  app.enableCors({ origin: config.corsOrigins });
  if (config.swaggerEnabled) {
    serveOpenApiDocument(app);
  }
}
