import { User, type UserRole } from "./User";

/** The plain shape saved to storage. */
export interface PatientRecord {
  id: string;
  email: string;
  fullName: string;
  nickname: string;
  anonymousMode: boolean;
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
  ) {
    super(id, email, createdAt);
  }

  get role(): UserRole {
    return "patient";
  }

  displayName(): string {
    return this.anonymousMode ? this.nickname : this.fullName;
  }

  static create(input: Omit<PatientRecord, "createdAt">): Patient {
    return new Patient(input.id, input.email, new Date(), input.fullName, input.nickname, input.anonymousMode);
  }

  static fromRecord(r: PatientRecord): Patient {
    return new Patient(r.id, r.email, new Date(r.createdAt), r.fullName, r.nickname, r.anonymousMode);
  }

  toRecord(): PatientRecord {
    return {
      id: this.id,
      email: this.email,
      fullName: this.fullName,
      nickname: this.nickname,
      anonymousMode: this.anonymousMode,
      createdAt: this.createdAt.toISOString(),
    };
  }
}
