import { PractitionerPolicy, type CredentialField, type DocumentType, type PractitionerType, type VerificationCheckId } from "../policies/PractitionerPolicy";
import type { Gender, Locale, Specialty } from "../types";
import { EgyptianNationalId } from "./EgyptianNationalId";

export type ApplicationStatus = "underReview" | "needsInfo" | "approved" | "rejected";
export type CheckResult = "pending" | "passed" | "failed";

/** Details of an uploaded file. The file itself will be stored on a secure server later. */
export interface DocumentMeta {
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  /** Where the file is kept in secure storage (real mode only). */
  path?: string;
}

export interface PractitionerProfile {
  fullNameAr: string;
  fullNameEn: string;
  gender: Gender;
  phone: string;
  yearsExperience: number;
  languages: Locale[];
  specialties: Specialty[];
  bio: string;
}

export interface Declarations {
  /** The information is true and complete. */
  accurate: boolean;
  /** The team may verify it with the Ministry of Health, the syndicate and the university. */
  consentToChecks: boolean;
  /** Agrees to the professional code of conduct and safety protocol. */
  codeOfConduct: boolean;
  /** Will not prescribe medication through the platform. */
  noPrescribing: boolean;
}

export interface ApplicationRecord {
  /** Same as the practitioner's account id: one application per account. */
  id: string;
  type: PractitionerType;
  profile: PractitionerProfile;
  nationalId: string;
  credentials: Partial<Record<CredentialField, string>>;
  documents: Partial<Record<DocumentType, DocumentMeta>>;
  declarations: Declarations;
  status: ApplicationStatus;
  checks: Partial<Record<VerificationCheckId, CheckResult>>;
  reviewNote: string;
  submittedAt: string;
  updatedAt: string;
}

export type IdentityWarning = "genderMismatch" | "underMinimumAge";

/** A therapist's, doctor's or coach's request to join, and the team's verification of it. */
export class PractitionerApplication {
  /** Practitioners must be at least this old. */
  static readonly MIN_AGE = 23;

  private constructor(private record: ApplicationRecord) {}

  static submit(input: Omit<ApplicationRecord, "status" | "checks" | "reviewNote" | "submittedAt" | "updatedAt">): PractitionerApplication {
    const now = new Date().toISOString();
    return new PractitionerApplication({ ...input, status: "underReview", checks: {}, reviewNote: "", submittedAt: now, updatedAt: now });
  }

  static fromRecord(record: ApplicationRecord): PractitionerApplication {
    return new PractitionerApplication(record);
  }

  toRecord(): ApplicationRecord {
    return structuredClone(this.record);
  }

  get id(): string {
    return this.record.id;
  }
  get type(): PractitionerType {
    return this.record.type;
  }
  get profile(): PractitionerProfile {
    return this.record.profile;
  }
  get credentials(): Partial<Record<CredentialField, string>> {
    return this.record.credentials;
  }
  get documents(): Partial<Record<DocumentType, DocumentMeta>> {
    return this.record.documents;
  }
  get status(): ApplicationStatus {
    return this.record.status;
  }
  get reviewNote(): string {
    return this.record.reviewNote;
  }
  get submittedAt(): Date {
    return new Date(this.record.submittedAt);
  }

  get policy(): PractitionerPolicy {
    return PractitionerPolicy.for(this.record.type);
  }

  /** The national ID number exactly as entered (digits only). */
  get nationalIdNumber(): string {
    return this.record.nationalId;
  }

  get nationalId(): EgyptianNationalId | null {
    return EgyptianNationalId.parse(this.record.nationalId);
  }

  /** Every check for this type of professional, with its current result. */
  checks(): { id: VerificationCheckId; result: CheckResult }[] {
    return this.policy.verificationChecks().map((id) => ({ id, result: this.record.checks[id] ?? "pending" }));
  }

  passedChecks(): number {
    return this.checks().filter((c) => c.result === "passed").length;
  }

  /** Things the reviewer should look at closely, found automatically from the ID number. */
  identityWarnings(): IdentityWarning[] {
    const id = this.nationalId;
    if (!id) return [];
    const warnings: IdentityWarning[] = [];
    if (id.gender !== this.record.profile.gender) warnings.push("genderMismatch");
    if (id.ageOn() < PractitionerApplication.MIN_AGE) warnings.push("underMinimumAge");
    return warnings;
  }

  isOpen(): boolean {
    return this.record.status === "underReview" || this.record.status === "needsInfo";
  }

  /** Approval needs every check passed. */
  canBeApproved(): boolean {
    return this.isOpen() && this.checks().every((c) => c.result === "passed");
  }

  setCheck(id: VerificationCheckId, result: CheckResult): void {
    this.update({ checks: { ...this.record.checks, [id]: result } });
  }

  approve(): void {
    if (!this.canBeApproved()) throw new Error("All verification checks must pass before approval.");
    this.update({ status: "approved", reviewNote: "" });
  }

  requestInfo(note: string): void {
    this.update({ status: "needsInfo", reviewNote: note });
  }

  reject(note: string): void {
    this.update({ status: "rejected", reviewNote: note });
  }

  private update(changes: Partial<ApplicationRecord>): void {
    this.record = { ...this.record, ...changes, updatedAt: new Date().toISOString() };
  }
}
