import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';

const description = `
REST API of a task tracker for engineering projects: users work in projects, a project holds
tasks with a status, an assignee and a deadline, and a task carries file attachments and comments.

## Connecting

- Every path starts with \`/api/v1\`. Requests and responses are JSON, except the file upload,
  which is \`multipart/form-data\`.
- Every endpoint except \`GET /api/v1/health\` needs the header
  \`Authorization: Bearer <access token>\` (a JWT). Without it the answer is \`401 UNAUTHENTICATED\`.
- Ids are UUID strings. Timestamps are ISO 8601 in UTC (\`2026-12-03T10:15:30.000Z\`).
  A deadline is a calendar date without time (\`2027-01-15\`).

## Responses

A successful answer wraps the payload in \`data\`; a list that is paged adds \`meta\`:

\`\`\`json
{ "data": [{ "id": "019b0000-0000-7000-8000-000000000201", "title": "..." }],
  "meta": { "page": 1, "perPage": 20, "total": 57 } }
\`\`\`

Paged lists take \`page\` (from 1) and \`perPage\` (1-100, default 20). A successful \`DELETE\`
answers \`204\` with an empty body.

## Errors

Every failure has the same shape. Branch on \`error.code\`, which never changes; \`error.message\`
is for people and may be reworded.

\`\`\`json
{ "error": { "code": "VALIDATION_FAILED", "message": "Request validation failed",
             "details": [{ "field": "title", "messages": ["title should not be empty"] }] } }
\`\`\`

Each endpoint lists the codes it can answer. Any endpoint may also answer \`400 BAD_REQUEST\`
(a body that is not valid JSON), \`500 INTERNAL_ERROR\` and \`503 SERVICE_UNAVAILABLE\`.

## Status of the implementation

This build publishes the contract only. Token verification and the business logic behind the
endpoints are not implemented, so a request that passes the checks above answers
\`501 NOT_IMPLEMENTED\` in the error shape.
`;

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Task Tracker API')
    .setDescription(description)
    .setVersion('1.0.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Access token of the signed-in user',
    })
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
