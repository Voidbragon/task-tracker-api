export interface AccessToken {
  readonly token: string;
  readonly expiresAt: Date;
}

export abstract class AccessTokenIssuer {
  abstract issue(userId: string): AccessToken;
}
