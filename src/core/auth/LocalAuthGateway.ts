import { IdGenerator } from "@/lib/utils/IdGenerator";
import { PasswordHasher } from "@/lib/utils/PasswordHasher";
import type { AccountMetadata, AuthGateway, GatewaySignUpResult } from "./AuthGateway";

interface Credential {
  userId: string;
  /** One-way hash of the password; the user id is the salt. */
  passwordHash: string;
}

/**
 * Preview login system: keeps hashed passwords and the signed-in user in this browser.
 * Replaced by SupabaseAuthGateway once Supabase keys are set.
 */
export class LocalAuthGateway implements AuthGateway {
  private static readonly CREDENTIALS_KEY = "hc.credentials";
  private static readonly SESSION_KEY = "hc.session";
  private static readonly EVENT = "hc:session-changed";

  async isEmailTaken(email: string): Promise<boolean> {
    return Boolean(this.credentials()[LocalAuthGateway.normalize(email)]);
  }

  async signUp(email: string, password: string, metadata: AccountMetadata): Promise<GatewaySignUpResult> {
    if (await this.isEmailTaken(email)) return { ok: false, error: "emailTaken" };
    const userId = IdGenerator.next(metadata.role === "patient" ? "pat" : "prc");
    await this.register(userId, email, password);
    this.setSession(userId);
    return { ok: true, userId };
  }

  /** Adds a login without signing in. Used for test accounts. */
  async register(userId: string, email: string, password: string): Promise<void> {
    const all = this.credentials();
    all[LocalAuthGateway.normalize(email)] = { userId, passwordHash: await PasswordHasher.hash(password, userId) };
    this.write(LocalAuthGateway.CREDENTIALS_KEY, all);
  }

  async signIn(email: string, password: string): Promise<string | null> {
    const credential = this.credentials()[LocalAuthGateway.normalize(email)];
    if (!credential || !(await PasswordHasher.matches(password, credential.userId, credential.passwordHash))) return null;
    this.setSession(credential.userId);
    return credential.userId;
  }

  async signOut(): Promise<void> {
    this.setSession(null);
  }

  async currentUserId(): Promise<string | null> {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(LocalAuthGateway.SESSION_KEY);
      return raw ? (JSON.parse(raw) as { id: string }).id : null;
    } catch {
      return null;
    }
  }

  onChange(listener: () => void): () => void {
    window.addEventListener(LocalAuthGateway.EVENT, listener);
    window.addEventListener("storage", listener);
    return () => {
      window.removeEventListener(LocalAuthGateway.EVENT, listener);
      window.removeEventListener("storage", listener);
    };
  }

  private setSession(userId: string | null): void {
    if (typeof window === "undefined") return;
    if (userId) window.localStorage.setItem(LocalAuthGateway.SESSION_KEY, JSON.stringify({ id: userId }));
    else window.localStorage.removeItem(LocalAuthGateway.SESSION_KEY);
    window.dispatchEvent(new Event(LocalAuthGateway.EVENT));
  }

  private credentials(): Record<string, Credential> {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(window.localStorage.getItem(LocalAuthGateway.CREDENTIALS_KEY) ?? "{}") as Record<string, Credential>;
    } catch {
      return {};
    }
  }

  private write(key: string, value: unknown): void {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  private static normalize(email: string): string {
    return email.trim().toLowerCase();
  }
}
