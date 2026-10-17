/**
 * The login system: creates accounts, checks passwords and remembers who is signed in.
 * Two versions: LocalAuthGateway (preview, in this browser) and SupabaseAuthGateway (real).
 */

export type AccountKind = "patient" | "practitioner";

/** Saved with the login, so the database knows what kind of account to create. */
export interface AccountMetadata {
  role: AccountKind;
  fullName: string;
  nickname?: string;
  anonymousMode?: boolean;
}

export type GatewayError =
  /** An account with this email already exists. */
  | "emailTaken"
  /** The login system rejected the password as too weak. */
  | "weakPassword"
  /** The account was created but the email must be confirmed before signing in. */
  | "confirmEmail"
  | "unknown";

export type GatewaySignUpResult = { ok: true; userId: string } | { ok: false; error: GatewayError };

export interface AuthGateway {
  /** Only possible in preview mode; the real system never reveals which emails exist. */
  isEmailTaken(email: string): Promise<boolean>;
  signUp(email: string, password: string, metadata: AccountMetadata): Promise<GatewaySignUpResult>;
  /** Returns the user's id, or null if the email or password is wrong. */
  signIn(email: string, password: string): Promise<string | null>;
  signOut(): Promise<void>;
  currentUserId(): Promise<string | null>;
  /** Calls `listener` whenever someone signs in or out. Returns an "unsubscribe" function. */
  onChange(listener: () => void): () => void;
}
