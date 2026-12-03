import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import type { UserSummaryDto } from '../../application/users/user.dto.js';

@ApiSchema({ name: 'UserSummaryResponse' })
export class UserSummarySerializer implements UserSummaryDto {
  @Expose()
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000001' })
  id!: string;

  @Expose()
  @ApiProperty({ format: 'email', example: 'olena.kovalenko@example.com' })
  email!: string;

  @Expose()
  @ApiProperty({ example: 'Olena Kovalenko' })
  fullName!: string;
}
