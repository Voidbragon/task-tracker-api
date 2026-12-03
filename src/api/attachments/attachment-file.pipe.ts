import { FileValidator, Injectable, ParseFilePipe } from '@nestjs/common';
import { FieldError } from '#api/common/error.response.js';
import { RequestValidationException } from '#api/common/request-validation.js';

interface LengthLimit {
  readonly maxLength: number;
}

class NonEmptyFileValidator extends FileValidator {
  isValid(file: Express.Multer.File): boolean {
    return file.size > 0;
  }

  buildErrorMessage(): string {
    return 'file must not be empty';
  }
}

class FileNameLengthValidator extends FileValidator<LengthLimit> {
  isValid(file: Express.Multer.File): boolean {
    return file.originalname.length <= this.validationOptions.maxLength;
  }

  buildErrorMessage(): string {
    return `file name must be shorter than or equal to ${this.validationOptions.maxLength} characters`;
  }
}

class ContentTypeLengthValidator extends FileValidator<LengthLimit> {
  isValid(file: Express.Multer.File): boolean {
    return file.mimetype.length <= this.validationOptions.maxLength;
  }

  buildErrorMessage(): string {
    return `file content type must be shorter than or equal to ${this.validationOptions.maxLength} characters`;
  }
}

@Injectable()
export class AttachmentFilePipe extends ParseFilePipe {
  constructor() {
    super({
      validators: [
        new NonEmptyFileValidator({}),
        new FileNameLengthValidator({ maxLength: 255 }),
        new ContentTypeLengthValidator({ maxLength: 255 }),
      ],
      exceptionFactory: (message) =>
        new RequestValidationException([new FieldError('file', [message])]),
    });
  }
}
