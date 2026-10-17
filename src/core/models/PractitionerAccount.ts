import { User, type UserRole } from "./User";

/** The sign-in account of a therapist, doctor or coach. Their professional details live in their application. */
export interface PractitionerAccountRecord {
  id: string;
  email: string;
  fullName: string;
  /** One-way hash of the password; the account id is the salt. */
  passwordHash: string;
  createdAt: string;
}

export class PractitionerAccount extends User {
  private constructor(
    id: string,
    email: string,
    createdAt: Date,
    public readonly fullName: string,
    public readonly passwordHash: string,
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

  static create(input: Omit<PractitionerAccountRecord, "createdAt">): PractitionerAccount {
    return new PractitionerAccount(input.id, input.email, new Date(), input.fullName, input.passwordHash);
  }

  static fromRecord(r: PractitionerAccountRecord): PractitionerAccount {
    return new PractitionerAccount(r.id, r.email, new Date(r.createdAt), r.fullName, r.passwordHash);
  }

  toRecord(): PractitionerAccountRecord {
    return {
      id: this.id,
      email: this.email,
      fullName: this.fullName,
      passwordHash: this.passwordHash,
      createdAt: this.createdAt.toISOString(),
    };
  }
}
