import { ApiProperty } from '@nestjs/swagger';
import type { UserSummaryDto } from '../../application/users/user.dto.js';

export class UserSummaryResponse implements UserSummaryDto {
  @ApiProperty({ format: 'uuid', example: '019b0000-0000-7000-8000-000000000001' })
  id!: string;

  @ApiProperty({ format: 'email', example: 'olena.kovalenko@example.com' })
  email!: string;

  @ApiProperty({ example: 'Olena Kovalenko' })
  fullName!: string;
}
