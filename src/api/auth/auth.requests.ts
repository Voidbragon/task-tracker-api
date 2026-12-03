import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';
import { NormalizeEmail } from '#api/common/input-rules.js';
import type { DemoLoginData } from '#application/auth/auth.dto.js';

export class DemoLoginRequest implements DemoLoginData {
  @ApiProperty({
    format: 'email',
    example: 'olena.kovalenko@example.com',
    description: 'Email of a seeded user',
  })
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(320)
  email!: string;
}
