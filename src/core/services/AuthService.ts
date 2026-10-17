import { Patient } from "../models/Patient";
import { PractitionerAccount } from "../models/PractitionerAccount";
import type { PatientRepository } from "../repositories/PatientRepository";
import type { PractitionerRepository } from "../repositories/PractitionerRepository";
import { IdGenerator } from "@/lib/utils/IdGenerator";
import { PasswordHasher } from "@/lib/utils/PasswordHasher";
import { Validator } from "@/lib/utils/Validator";
import type { AccountRole, SessionStore } from "./SessionStore";

export interface SignUpInput {
  fullName: string;
  nickname: string;
  anonymousMode: boolean;
  email: string;
  password: string;
}

export type SignUpField = keyof SignUpInput;
export type SignUpErrorCode = "required" | "invalidEmail" | "emailTaken" | "passwordTooShort";
export type SignUpErrors = Partial<Record<SignUpField, SignUpErrorCode>>;
export type SignUpResult = { ok: true; patient: Patient } | { ok: false; errors: SignUpErrors };

export type SignInResult = { ok: true; role: AccountRole } | { ok: false; error: "invalidCredentials" };

/**
 * Mock accounts that live in this browser only, for both patients and practitioners.
 * Real accounts (server, email verification, 2-factor login) come later.
 */
export class AuthService {
  static readonly MIN_PASSWORD_LENGTH = 8;

  constructor(
    private readonly patients: PatientRepository,
    private readonly practitioners: PractitionerRepository,
    private readonly session: SessionStore,
  ) {}

  /** An email can belong to only one account, patient or practitioner. */
  isEmailTaken(email: string): boolean {
    return Boolean(this.patients.findByEmail(email) || this.practitioners.findByEmail(email));
  }

  validate(input: SignUpInput): SignUpErrors {
    const errors: SignUpErrors = {};
    if (input.anonymousMode) {
      if (!Validator.isFilled(input.nickname)) errors.nickname = "required";
    } else if (!Validator.isFilled(input.fullName)) {
      errors.fullName = "required";
    }
    if (!Validator.isEmail(input.email)) errors.email = "invalidEmail";
    else if (this.isEmailTaken(input.email)) errors.email = "emailTaken";
    if (!Validator.hasMinLength(input.password, AuthService.MIN_PASSWORD_LENGTH)) errors.password = "passwordTooShort";
    return errors;
  }

  async signUp(input: SignUpInput): Promise<SignUpResult> {
    const errors = this.validate(input);
    if (Object.keys(errors).length > 0) return { ok: false, errors };

    const id = IdGenerator.next("pat");
    const patient = Patient.create({
      id,
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      nickname: input.nickname.trim(),
      anonymousMode: input.anonymousMode,
      passwordHash: await PasswordHasher.hash(input.password, id),
    });
    this.patients.save(patient);
    this.session.set({ role: "patient", id: patient.id });
    return { ok: true, patient };
  }

  /** Creates a practitioner's sign-in account. Their checks happen in PractitionerOnboardingService. */
  async registerPractitioner(fullName: string, email: string, password: string): Promise<PractitionerAccount> {
    const id = IdGenerator.next("prc");
    const account = PractitionerAccount.create({
      id,
      email: email.trim().toLowerCase(),
      fullName: fullName.trim(),
      passwordHash: await PasswordHasher.hash(password, id),
    });
    this.practitioners.save(account);
    this.session.set({ role: "practitioner", id });
    return account;
  }

  async signIn(email: string, password: string): Promise<SignInResult> {
    const patient = this.patients.findByEmail(email);
    if (patient && (await PasswordHasher.matches(password, patient.id, patient.passwordHash))) {
      this.session.set({ role: "patient", id: patient.id });
      return { ok: true, role: "patient" };
    }
    const practitioner = this.practitioners.findByEmail(email);
    if (practitioner && (await PasswordHasher.matches(password, practitioner.id, practitioner.passwordHash))) {
      this.session.set({ role: "practitioner", id: practitioner.id });
      return { ok: true, role: "practitioner" };
    }
    return { ok: false, error: "invalidCredentials" };
  }

  currentPatient(): Patient | null {
    const s = this.session.get();
    return (s?.role === "patient" && this.patients.findById(s.id)) || null;
  }

  currentPractitioner(): PractitionerAccount | null {
    const s = this.session.get();
    return (s?.role === "practitioner" && this.practitioners.findById(s.id)) || null;
  }

  signOut(): void {
    this.session.set(null);
  }

  onChange(listener: () => void): () => void {
    return this.session.subscribe(listener);
  }
}
