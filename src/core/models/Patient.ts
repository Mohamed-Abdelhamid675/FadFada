import { User, type UserRole } from "./User";

/** The plain shape saved to storage. */
export interface PatientRecord {
  id: string;
  email: string;
  fullName: string;
  nickname: string;
  anonymousMode: boolean;
  /** One-way hash of the password (the password itself is never stored). The patient id is the salt. */
  passwordHash: string;
  createdAt: string;
}

export class Patient extends User {
  private constructor(
    id: string,
    email: string,
    createdAt: Date,
    public readonly fullName: string,
    public readonly nickname: string,
    /** Anonymous mode shows a nickname instead of the real name, for privacy. */
    public readonly anonymousMode: boolean,
    public readonly passwordHash: string,
  ) {
    super(id, email, createdAt);
  }

  get role(): UserRole {
    return "patient";
  }

  displayName(): string {
    return this.anonymousMode ? this.nickname : this.fullName;
  }

  /** First letter of the display name, used for the account avatar. */
  get initial(): string {
    return this.displayName().trim().charAt(0).toUpperCase();
  }

  static create(input: Omit<PatientRecord, "createdAt">): Patient {
    return new Patient(input.id, input.email, new Date(), input.fullName, input.nickname, input.anonymousMode, input.passwordHash);
  }

  static fromRecord(r: PatientRecord): Patient {
    return new Patient(r.id, r.email, new Date(r.createdAt), r.fullName, r.nickname, r.anonymousMode, r.passwordHash ?? "");
  }

  toRecord(): PatientRecord {
    return {
      id: this.id,
      email: this.email,
      fullName: this.fullName,
      nickname: this.nickname,
      anonymousMode: this.anonymousMode,
      passwordHash: this.passwordHash,
      createdAt: this.createdAt.toISOString(),
    };
  }
}
