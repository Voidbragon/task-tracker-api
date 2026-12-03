import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ErrorCode } from '../../application/common/error-code.js';

export class FieldError {
  @ApiProperty({ example: 'title', description: 'Name of the rejected body, query or path field' })
  readonly field: string;

  @ApiProperty({ example: ['title should not be empty'], type: [String] })
  readonly messages: string[];

  constructor(field: string, messages: string[]) {
    this.field = field;
    this.messages = messages;
  }
}

export class ErrorBody {
  @ApiProperty({
    enum: ErrorCode,
    enumName: 'ErrorCode',
    description: 'Stable machine-readable code to branch on',
  })
  readonly code: ErrorCode;

  @ApiProperty({ example: 'The task does not exist', description: 'Human-readable explanation' })
  readonly message: string;

  @ApiPropertyOptional({
    type: [FieldError],
    description: 'Per-field problems, present only for `VALIDATION_FAILED`',
  })
  readonly details?: FieldError[];

  constructor(code: ErrorCode, message: string, details?: FieldError[]) {
    this.code = code;
    this.message = message;
    this.details = details;
  }
}

export class ErrorResponse {
  @ApiProperty({ type: ErrorBody })
  readonly error: ErrorBody;

  constructor(error: ErrorBody) {
    this.error = error;
  }
}
