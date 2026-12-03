export interface DemoLoginData {
  readonly email: string;
}

export interface AccessTokenDto {
  readonly accessToken: string;
  readonly tokenType: 'Bearer';
  readonly expiresAt: Date;
}
