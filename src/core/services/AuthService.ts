import { Patient } from "../models/Patient";
import type { PatientRepository } from "../repositories/PatientRepository";
import { IdGenerator } from "@/lib/utils/IdGenerator";
import { Validator } from "@/lib/utils/Validator";
import type { SessionStore } from "./SessionStore";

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

/**
 * Mock sign-up and sign-in. No password is stored and nothing leaves the browser.
 * Real accounts (email verification, 2-factor login) come when we add a server.
 */
export class AuthService {
  static readonly MIN_PASSWORD_LENGTH = 8;

  constructor(
    private readonly patients: PatientRepository,
    private readonly session: SessionStore,
  ) {}

  validate(input: SignUpInput): SignUpErrors {
    const errors: SignUpErrors = {};
    if (input.anonymousMode) {
      if (!Validator.isFilled(input.nickname)) errors.nickname = "required";
    } else if (!Validator.isFilled(input.fullName)) {
      errors.fullName = "required";
    }
    if (!Validator.isEmail(input.email)) errors.email = "invalidEmail";
    else if (this.patients.findByEmail(input.email)) errors.email = "emailTaken";
    if (!Validator.hasMinLength(input.password, AuthService.MIN_PASSWORD_LENGTH)) errors.password = "passwordTooShort";
    return errors;
  }

  signUp(input: SignUpInput): SignUpResult {
    const errors = this.validate(input);
    if (Object.keys(errors).length > 0) return { ok: false, errors };

    const patient = Patient.create({
      id: IdGenerator.next("pat"),
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      nickname: input.nickname.trim(),
      anonymousMode: input.anonymousMode,
    });
    this.patients.save(patient);
    this.session.setPatientId(patient.id);
    return { ok: true, patient };
  }

  currentPatient(): Patient | null {
    const id = this.session.getPatientId();
    return (id && this.patients.findById(id)) || null;
  }

  signOut(): void {
    this.session.setPatientId(null);
  }

  onChange(listener: () => void): () => void {
    return this.session.subscribe(listener);
  }
}
