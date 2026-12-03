import type { OpenAPIObject } from '@nestjs/swagger';
import { buildOpenApiDocument } from '../../src/api/openapi-document.js';
import { startApi, type Api } from '../support/api.js';

type PathItem = OpenAPIObject['paths'][string];
type Operation = NonNullable<PathItem['get']>;
type OperationResponse = NonNullable<Operation['responses'][string]>;

interface DocumentedOperation {
  readonly name: string;
  readonly operation: Operation;
}

function operationsOf(document: OpenAPIObject): DocumentedOperation[] {
  const methods = ['get', 'post', 'put', 'patch', 'delete'] as const;
  return Object.entries(document.paths).flatMap(([path, item]) =>
    methods.flatMap((method) => {
      const operation = item[method];
      return operation === undefined
        ? []
        : [{ name: `${method.toUpperCase()} ${path}`, operation }];
    }),
  );
}

function errorResponsesOf(operation: Operation): OperationResponse[] {
  return Object.entries(operation.responses)
    .filter(([status]) => Number(status) >= 400)
    .flatMap(([, response]) => (response === undefined ? [] : [response]));
}

function isDocumentedError(response: OperationResponse): boolean {
  if (!('content' in response)) {
    return false;
  }
  const content = response.content?.['application/json'];
  const schema = content?.schema;
  const referencesErrorSchema =
    schema !== undefined &&
    '$ref' in schema &&
    schema.$ref === '#/components/schemas/ErrorResponse';
  return referencesErrorSchema && Object.keys(content?.examples ?? {}).length > 0;
}

describe('OpenAPI document', () => {
  const publicOperations = ['GET /api/health'];
  let api: Api;
  let document: OpenAPIObject;

  beforeAll(async () => {
    api = await startApi();
    document = buildOpenApiDocument(api);
  });

  afterAll(async () => {
    await api.close();
  });

  it('gives every operation a summary and an operation id unique in the document', () => {
    const operations = operationsOf(document);

    const withoutSummary = operations.filter((entry) => !entry.operation.summary);
    const operationIds = operations.map((entry) => entry.operation.operationId);
    expect(withoutSummary.map((entry) => entry.name)).toEqual([]);
    expect(new Set(operationIds).size).toBe(operations.length);
  });

  it('marks every operation except the public ones as bearer-protected with a 401 answer', () => {
    const unprotected = operationsOf(document).filter((entry) => {
      const requirements = entry.operation.security ?? [];
      const requiresBearer = requirements.some((requirement) => 'bearer' in requirement);
      return !requiresBearer || !('401' in entry.operation.responses);
    });

    expect(unprotected.map((entry) => entry.name)).toEqual([
      'GET /api/health',
      'POST /api/auth/demo-login',
    ]);
  });

  it('describes every error answer with the shared error schema and an example per code', () => {
    const undocumented = operationsOf(document).filter((entry) =>
      errorResponsesOf(entry.operation).some((response) => !isDocumentedError(response)),
    );

    expect(undocumented.map((entry) => entry.name)).toEqual([]);
  });

  it('asks for the version header on every operation except the public ones', () => {
    const unversioned = operationsOf(document).filter((entry) => {
      const parameters = entry.operation.parameters ?? [];
      return !parameters.some(
        (parameter) =>
          'name' in parameter && parameter.in === 'header' && parameter.name === 'X-API-Version',
      );
    });

    expect(unversioned.map((entry) => entry.name)).toEqual(publicOperations);
  });
});
