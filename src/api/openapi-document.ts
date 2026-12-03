import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';

const description = `
REST API of a task tracker for engineering projects: users work in projects, a project holds
tasks with a status, an assignee and a deadline, and a task carries file attachments and comments.

## Connecting

- Every path starts with \`/api\`. Requests and responses are JSON, except the file upload,
  which is \`multipart/form-data\`.
- The version of the API travels in the header \`X-API-Version: 1\`, not in the path. Every
  endpoint except \`GET /api/health\` needs it; without it, or with a version that does not
  exist, the answer is \`404 ROUTE_NOT_FOUND\`.
- Every endpoint except \`GET /api/health\` and the sign-in needs the header
  \`Authorization: Bearer <access token>\` (a JWT). Without it the answer is \`401 UNAUTHENTICATED\`.
- Ids are UUID strings. Timestamps are ISO 8601 in UTC (\`2026-12-03T10:15:30.000Z\`).
  A deadline is a calendar date without time (\`2027-01-15\`).

## Responses

A successful answer wraps the payload in \`data\`:

\`\`\`json
{
  "data": {
    "id": "019b0000-0000-7000-8000-000000000201",
    "title": "Verify the live load calculation for the main span"
  }
}
\`\`\`

A paged list adds \`meta\`:

\`\`\`json
{
  "data": [
    {
      "id": "019b0000-0000-7000-8000-000000000201",
      "title": "Verify the live load calculation for the main span"
    }
  ],
  "meta": {
    "page": 1,
    "perPage": 20,
    "total": 57
  }
}
\`\`\`

Paged lists take \`page\` (from 1) and \`perPage\` (1-100, default 20). A successful \`DELETE\`
answers \`204\` with an empty body.

## Access

A user sees only the projects they are a member of, with the tasks, attachments and comments
inside them. Anything else answers \`404\`, the same as an id that does not exist. \`403 FORBIDDEN\`
means the user is a member, but the action needs another role; each endpoint says who may call it.

## Errors

Every failure has the same shape. Branch on \`error.code\`, which never changes; \`error.message\`
is for people and may be reworded. \`error.details\` is present only for \`VALIDATION_FAILED\` and
lists the rejected fields.

\`\`\`json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Request validation failed",
    "details": [
      {
        "field": "title",
        "messages": ["title should not be empty"]
      }
    ]
  }
}
\`\`\`

Each endpoint lists the codes it can answer. Any endpoint may also answer \`400 BAD_REQUEST\`
(a body that is not valid JSON), \`500 INTERNAL_ERROR\` and \`503 SERVICE_UNAVAILABLE\`.

## Signing in

Call \`POST /api/auth/demo-login\` with the email of a seeded user, press **Authorize** and paste
\`data.accessToken\`. The token expires after an hour by default;
then every call answers \`401 UNAUTHENTICATED\` until a new one is taken.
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
