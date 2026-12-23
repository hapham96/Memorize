export type RegisterRequest = {
  email: string;
  password: string;
  name: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

/** POST /auth/register and POST /auth/login both return only the JWT. */
export type AuthResponse = {
  accessToken: string;
};

/**
 * POST /auth/google — `idToken` is the credential Google Identity Services
 * hands the browser. The backend verifies it (signature, `aud`, `iss`, `exp`)
 * and finds or creates the account by its email.
 */
export type GoogleLoginRequest = {
  idToken: string;
  /** Stored only if the call creates the account. */
  src?: string;
};

/**
 * Same JWT as `/auth/login`, plus whether the account was created by this call
 * — the one signal that tells a first Google sign-in from a returning one.
 */
export type GoogleAuthResponse = AuthResponse & {
  isNewUser?: boolean;
  /** Linking removed a password set before the email was verified. */
  passwordRemoved?: boolean;
};

/** Claims the backend puts in the JWT — `sub` is the numeric user id. */
export type JwtPayload = {
  sub: number;
  iat?: number;
  exp?: number;
};

/** GET /users/profile — the account behind the bearer token. */
export type ProfileResponse = {
  userId: number;
  name: string;
  email: string;
  hasPassword?: boolean;
  /** When the account locks unless its email is confirmed; null if never. */
  emailVerifyDeadline?: string | null;
  /** False hides Battle, Memory chain and Diglot Weave until the User first comes back. */
  showExtras?: boolean;
};

/** PATCH /users/name — the only endpoint that writes the display name back. */
export type UpdateNameRequest = {
  name: string;
};

/** PATCH /users/password — the current password is verified server-side. */
export type UpdatePasswordRequest = {
  /** Left out by an account that has no password yet. */
  currentPassword?: string;
  newPassword: string;
};

/** What we persist locally after a successful login/register. */
export type AuthSession = {
  accessToken: string;
  userId: number | null;
  email: string;
  /** From `GET /users/profile`; null until that call answers (or if it failed). */
  name: string | null;
  /** False only when the server says the account has no password yet. */
  hasPassword?: boolean;
  emailVerifyDeadline?: string | null;
  /** False hides Battle, Memory chain and Diglot Weave until the User first comes back. */
  showExtras?: boolean;
  /** Epoch ms from the JWT `exp` claim, or null when the token carries none. */
  expiresAt: number | null;
};
