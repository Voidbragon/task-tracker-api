import { ErrorCode } from './error-code.js';

export class ApplicationError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class NotImplementedError extends ApplicationError {
  constructor(operation: string) {
    super(ErrorCode.NotImplemented, `${operation} is not implemented yet`);
  }
}
