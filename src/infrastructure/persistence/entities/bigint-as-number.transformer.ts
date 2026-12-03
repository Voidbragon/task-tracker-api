import type { ValueTransformer } from 'typeorm';

export class BigIntAsNumber implements ValueTransformer {
  to(value: number): number {
    return value;
  }

  from(value: string): number {
    return Number(value);
  }
}
