/**
 * Turns a password into a one-way hash so the password itself is never stored.
 *
 * Demo only: this runs in the browser. Real accounts will hash passwords on the
 * server with a slow algorithm made for passwords (bcrypt or Argon2).
 */
export class PasswordHasher {
  static async hash(password: string, salt: string): Promise<string> {
    const bytes = new TextEncoder().encode(`${salt}:${password}`);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  static async matches(password: string, salt: string, expectedHash: string): Promise<boolean> {
    return (await PasswordHasher.hash(password, salt)) === expectedHash;
  }
}
