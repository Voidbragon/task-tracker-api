import { BadRequestException, Injectable, ValidationPipe } from '@nestjs/common';
import { FieldError } from './error.response.js';

export class RequestValidationException extends BadRequestException {
  constructor(readonly fieldErrors: FieldError[]) {
    super('Request validation failed');
  }
}

@Injectable()
export class RequestValidationPipe extends ValidationPipe {
  constructor() {
    super({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) =>
        new RequestValidationException(
          errors.map(
            (error) => new FieldError(error.property, Object.values(error.constraints ?? {})),
          ),
        ),
    });
  }
}
