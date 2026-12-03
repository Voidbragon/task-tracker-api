import { ApplicationError } from '../../src/application/common/application-error.js';
import type { ErrorCode } from '../../src/application/common/error-code.js';

export async function errorCodeOf(work: Promise<unknown>): Promise<ErrorCode | null> {
  try {
    await work;
    return null;
  } catch (error) {
    if (error instanceof ApplicationError) {
      return error.code;
    }
    throw error;
  }
}
