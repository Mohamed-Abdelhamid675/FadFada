import type { Locale } from "../types";

export type UserRole = "patient" | "therapist" | "admin";

/**
 * Base class for everyone who has an account.
 * Patient and Therapist extend it and fill in the parts that differ.
 */
export abstract class User {
  protected constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly createdAt: Date,
  ) {}

  abstract get role(): UserRole;

  /** The name to show on screen in the given language. */
  abstract displayName(locale: Locale): string;
}
