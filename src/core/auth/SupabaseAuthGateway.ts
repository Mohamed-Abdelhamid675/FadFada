import type { SupabaseClient } from "@supabase/supabase-js";
import type { AccountMetadata, AuthGateway, GatewayError, GatewaySignUpResult } from "./AuthGateway";

/**
 * Real login system using Supabase Auth: passwords are stored and checked by Supabase,
 * never by our code. A database trigger creates the matching row in `profiles`
 * from the metadata passed at sign-up (see supabase/migrations).
 */
export class SupabaseAuthGateway implements AuthGateway {
  constructor(private readonly supabase: SupabaseClient) {}

  /** Supabase does not reveal which emails exist; duplicates are reported by signUp instead. */
  async isEmailTaken(): Promise<boolean> {
    return false;
  }

  async signUp(email: string, password: string, metadata: AccountMetadata): Promise<GatewaySignUpResult> {
    const { data, error } = await this.supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          role: metadata.role,
          full_name: metadata.fullName,
          nickname: metadata.nickname ?? "",
          anonymous_mode: metadata.anonymousMode ?? false,
        },
      },
    });
    if (error) return { ok: false, error: SupabaseAuthGateway.mapError(error.message) };
    // With "Confirm email" on, Supabase returns a user with no identities when the email already exists.
    if (data.user && data.user.identities?.length === 0) return { ok: false, error: "emailTaken" };
    if (!data.session || !data.user) return { ok: false, error: "confirmEmail" };
    return { ok: true, userId: data.user.id };
  }

  async signIn(email: string, password: string): Promise<string | null> {
    const { data, error } = await this.supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    return error ? null : (data.user?.id ?? null);
  }

  async signOut(): Promise<void> {
    await this.supabase.auth.signOut();
  }

  async currentUserId(): Promise<string | null> {
    const { data } = await this.supabase.auth.getSession();
    return data.session?.user.id ?? null;
  }

  onChange(listener: () => void): () => void {
    const { data } = this.supabase.auth.onAuthStateChange(() => listener());
    return () => data.subscription.unsubscribe();
  }

  private static mapError(message: string): GatewayError {
    const m = message.toLowerCase();
    if (m.includes("already registered") || m.includes("already exists")) return "emailTaken";
    if (m.includes("password")) return "weakPassword";
    return "unknown";
  }
}
