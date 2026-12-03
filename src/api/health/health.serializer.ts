import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

@ApiSchema({ name: 'HealthResponse' })
export class HealthSerializer {
  @Expose()
  @ApiProperty({ enum: ['ok'], example: 'ok' })
  readonly status = 'ok';
}
