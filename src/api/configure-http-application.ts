import { VersioningType, type INestApplication } from '@nestjs/common';
import { AppConfig } from '../config/app.config.js';
import { apiVersionHeader } from './common/api-version.js';
import { serveOpenApiDocument } from './openapi-document.js';

export function configureHttpApplication(app: INestApplication): void {
  const config = app.get(AppConfig);
  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.HEADER,
    header: apiVersionHeader,
    defaultVersion: '1',
  });
  app.useSecurityHeaders();
  app.enableCors({ origin: config.corsOrigins });
  if (config.swaggerEnabled) {
    serveOpenApiDocument(app);
  }
}
