import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';
import type { DemoLoginData } from '../../application/auth/auth.dto.js';
import { NormalizeEmail } from '../common/input-rules.js';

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
