import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import type { AccessTokenDto } from '../../application/auth/auth.dto.js';

@ApiSchema({ name: 'AccessTokenResponse' })
export class AccessTokenSerializer implements AccessTokenDto {
  @Expose()
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMTliIn0.c2lnbmF0dXJl',
    description: 'JWT to send as `Authorization: Bearer <accessToken>`',
  })
  accessToken!: string;

  @Expose()
  @ApiProperty({ enum: ['Bearer'], example: 'Bearer' })
  tokenType!: 'Bearer';

  @Expose()
  @ApiProperty({ type: String, format: 'date-time', description: 'When the token stops working' })
  expiresAt!: Date;
}
