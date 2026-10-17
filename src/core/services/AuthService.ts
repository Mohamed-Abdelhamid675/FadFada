import type { AuthGateway, GatewayError } from "../auth/AuthGateway";
import { Patient } from "../models/Patient";
import { PractitionerAccount } from "../models/PractitionerAccount";
import type { PatientStore, PractitionerStore } from "../repositories/ports";
import { Validator } from "@/lib/utils/Validator";

export interface SignUpInput {
  fullName: string;
  nickname: string;
  anonymousMode: boolean;
  email: string;
  password: string;
}

export type SignUpField = keyof SignUpInput;
export type SignUpErrorCode = "required" | "invalidEmail" | "emailTaken" | "passwordTooShort" | "weakPassword" | "confirmEmail" | "unknown";
export type SignUpErrors = Partial<Record<SignUpField, SignUpErrorCode>>;
export type SignUpResult = { ok: true; patient: Patient } | { ok: false; errors: SignUpErrors };

export type RegisterResult = { ok: true; account: PractitionerAccount } | { ok: false; error: GatewayError };
export type SignInResult = { ok: true; role: "patient" | "practitioner" } | { ok: false; error: "invalidCredentials" };

/** Who is signed in. At most one of the two is set. */
export interface CurrentAccount {
  patient: Patient | null;
  practitioner: PractitionerAccount | null;
}

/**
 * Sign-up, sign-in and "who is signed in", for both clients and practitioners.
 * The login itself (passwords, sessions) is done by the AuthGateway: Supabase Auth
 * in real mode, or the browser in preview mode.
 */
export class AuthService {
  static readonly MIN_PASSWORD_LENGTH = 8;

  /** Screens listening for sign-in changes (see onChange). */
  private readonly listeners = new Set<() => void>();

  constructor(
    private readonly gateway: AuthGateway,
    private readonly patients: PatientStore,
    private readonly practitioners: PractitionerStore,
  ) {}

  isEmailTaken(email: string): Promise<boolean> {
    return this.gateway.isEmailTaken(email);
  }

  async validate(input: SignUpInput): Promise<SignUpErrors> {
    const errors: SignUpErrors = {};
    if (input.anonymousMode) {
      if (!Validator.isFilled(input.nickname)) errors.nickname = "required";
    } else if (!Validator.isFilled(input.fullName)) {
      errors.fullName = "required";
    }
    if (!Validator.isEmail(input.email)) errors.email = "invalidEmail";
    else if (await this.isEmailTaken(input.email)) errors.email = "emailTaken";
    if (!Validator.hasMinLength(input.password, AuthService.MIN_PASSWORD_LENGTH)) errors.password = "passwordTooShort";
    return errors;
  }

  async signUp(input: SignUpInput): Promise<SignUpResult> {
    const errors = await this.validate(input);
    if (Object.keys(errors).length > 0) return { ok: false, errors };

    const result = await this.gateway.signUp(input.email, input.password, {
      role: "patient",
      fullName: input.fullName.trim(),
      nickname: input.nickname.trim(),
      anonymousMode: input.anonymousMode,
    });
    if (!result.ok) {
      return { ok: false, errors: result.error === "weakPassword" ? { password: "weakPassword" } : { email: result.error } };
    }

    const patient = Patient.create({
      id: result.userId,
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      nickname: input.nickname.trim(),
      anonymousMode: input.anonymousMode,
    });
    await this.patients.save(patient);
    this.notify(); // the profile exists now, so screens can show who is signed in
    return { ok: true, patient };
  }

  /** Creates a practitioner's account and signs them in. Their checks happen in PractitionerOnboardingService. */
  async registerPractitioner(fullName: string, email: string, password: string): Promise<RegisterResult> {
    const result = await this.gateway.signUp(email, password, { role: "practitioner", fullName: fullName.trim() });
    if (!result.ok) return result;
    const account = PractitionerAccount.create({ id: result.userId, email: email.trim().toLowerCase(), fullName: fullName.trim() });
    await this.practitioners.save(account);
    this.notify();
    return { ok: true, account };
  }

  async signIn(email: string, password: string): Promise<SignInResult> {
    const userId = await this.gateway.signIn(email, password);
    if (!userId) return { ok: false, error: "invalidCredentials" };
    const current = await this.accountFor(userId);
    return { ok: true, role: current.practitioner ? "practitioner" : "patient" };
  }

  async current(): Promise<CurrentAccount> {
    const userId = await this.gateway.currentUserId();
    return userId ? this.accountFor(userId) : { patient: null, practitioner: null };
  }

  signOut(): Promise<void> {
    return this.gateway.signOut();
  }

  /** Calls `listener` whenever someone signs in, signs up or signs out. Returns an "unsubscribe" function. */
  onChange(listener: () => void): () => void {
    this.listeners.add(listener);
    const unsubscribeGateway = this.gateway.onChange(listener);
    return () => {
      this.listeners.delete(listener);
      unsubscribeGateway();
    };
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }

  private async accountFor(userId: string): Promise<CurrentAccount> {
    const patient = (await this.patients.findById(userId)) ?? null;
    const practitioner = patient ? null : ((await this.practitioners.findById(userId)) ?? null);
    return { patient, practitioner };
  }
}
