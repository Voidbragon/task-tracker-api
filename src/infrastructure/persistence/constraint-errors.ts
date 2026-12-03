import { QueryFailedError } from 'typeorm';
import type { ApplicationError } from '../../application/common/application-error.js';

export type ConstraintErrors = ReadonlyMap<string, () => ApplicationError>;

export async function withConstraintErrors<T>(
  errors: ConstraintErrors,
  work: () => Promise<T>,
): Promise<T> {
  try {
    const result = await work();
    return result;
  } catch (error) {
    if (error instanceof QueryFailedError) {
      const driverError: { constraint?: string } = error.driverError;
      const toApplicationError = errors.get(driverError.constraint ?? '');
      if (toApplicationError !== undefined) {
        throw toApplicationError();
      }
    }
    throw error;
  }
}
