import { User, type UserRole } from "./User";

/** The sign-in account of a therapist, doctor or coach. Their professional details live in their application. */
export interface PractitionerAccountRecord {
  id: string;
  email: string;
  fullName: string;
  /** One-way hash of the password; the account id is the salt. */
  passwordHash: string;
  /**
   * The public profile clients book with (e.g. "th-nour"), once the practitioner is approved
   * and live. Empty until then.
   */
  therapistProfileId?: string;
  createdAt: string;
}

export class PractitionerAccount extends User {
  private constructor(
    id: string,
    email: string,
    createdAt: Date,
    public readonly fullName: string,
    public readonly passwordHash: string,
    public readonly therapistProfileId: string | null,
  ) {
    super(id, email, createdAt);
  }

  get role(): UserRole {
    return "therapist";
  }

  displayName(): string {
    return this.fullName;
  }

  get initial(): string {
    return this.fullName.replace(/^(د\.|Dr\.)\s*/i, "").trim().charAt(0).toUpperCase();
  }

  /** True once clients can find and book this practitioner. */
  hasLiveProfile(): boolean {
    return this.therapistProfileId !== null;
  }

  static create(input: Omit<PractitionerAccountRecord, "createdAt">): PractitionerAccount {
    return new PractitionerAccount(input.id, input.email, new Date(), input.fullName, input.passwordHash, input.therapistProfileId ?? null);
  }

  static fromRecord(r: PractitionerAccountRecord): PractitionerAccount {
    return new PractitionerAccount(r.id, r.email, new Date(r.createdAt), r.fullName, r.passwordHash, r.therapistProfileId ?? null);
  }

  toRecord(): PractitionerAccountRecord {
    return {
      id: this.id,
      email: this.email,
      fullName: this.fullName,
      passwordHash: this.passwordHash,
      therapistProfileId: this.therapistProfileId ?? undefined,
      createdAt: this.createdAt.toISOString(),
    };
  }
}
