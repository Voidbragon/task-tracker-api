import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Task Tracker API')
    .setDescription(readFileSync(join(import.meta.dirname, 'openapi-description.md'), 'utf8'))
    .setVersion('1.0.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Access token of the signed-in user',
    })
    .addTag('Auth', 'Access tokens for trying the API')
    .addTag('Projects', 'Projects the current user works in')
    .addTag('Project members', 'Who works in a project and in which role')
    .addTag('Tasks', 'Tasks of a project: status, assignee, deadline')
    .addTag('Attachments', 'Files attached to a task, such as drawings')
    .addTag('Comments', 'Discussion under a task')
    .addTag('Service', 'Operational endpoints')
    .build();
  return SwaggerModule.createDocument(app, config, {
    operationIdFactory: (_controllerKey, methodKey) => methodKey,
  });
}

export function serveOpenApiDocument(app: INestApplication): void {
  SwaggerModule.setup('docs', app, () => buildOpenApiDocument(app), {
    jsonDocumentUrl: 'docs/openapi.json',
    yamlDocumentUrl: 'docs/openapi.yaml',
    swaggerOptions: { persistAuthorization: true },
  });
}
