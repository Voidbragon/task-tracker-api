import { QueryFailedError } from 'typeorm';

export async function violatedConstraintOf(work: Promise<unknown>): Promise<string | null> {
  try {
    await work;
    return null;
  } catch (error) {
    if (error instanceof QueryFailedError) {
      const driverError: { constraint?: string } = error.driverError;
      return driverError.constraint ?? null;
    }
    throw error;
  }
}
