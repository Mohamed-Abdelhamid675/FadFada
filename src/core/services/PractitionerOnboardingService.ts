import { EgyptianNationalId } from "../models/EgyptianNationalId";
import { PractitionerApplication, type Declarations, type DocumentMeta, type PractitionerProfile } from "../models/PractitionerApplication";
import { PractitionerPolicy, type CredentialField, type DocumentType, type PractitionerType } from "../policies/PractitionerPolicy";
import type { ApplicationStore } from "../repositories/ports";
import type { DocumentStorage } from "../storage/DocumentStorage";
import type { Gender, Locale, Specialty } from "../types";
import { Validator } from "@/lib/utils/Validator";
import { AuthService } from "./AuthService";

/** Everything typed into the practitioner sign-up form, before it is checked. */
export interface PractitionerDraft {
  type: PractitionerType | null;
  fullNameAr: string;
  fullNameEn: string;
  gender: Gender | null;
  phone: string;
  email: string;
  password: string;
  yearsExperience: string;
  languages: Locale[];
  specialties: Specialty[];
  bio: string;
  nationalId: string;
  credentials: Partial<Record<CredentialField, string>>;
  /** Details of the chosen files, shown in the form. */
  documents: Partial<Record<DocumentType, DocumentMeta>>;
  /** The chosen files themselves, uploaded when the application is submitted. */
  files: Partial<Record<DocumentType, File>>;
  declarations: Declarations;
}

export const EMPTY_DRAFT: PractitionerDraft = {
  type: null,
  fullNameAr: "",
  fullNameEn: "",
  gender: null,
  phone: "",
  email: "",
  password: "",
  yearsExperience: "",
  languages: [],
  specialties: [],
  bio: "",
  nationalId: "",
  credentials: {},
  documents: {},
  files: {},
  declarations: { accurate: false, consentToChecks: false, codeOfConduct: false, noPrescribing: false },
};

/** The steps of the form, in order. */
export const ONBOARDING_STEPS = ["type", "account", "profile", "credentials", "documents", "review"] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export type FieldErrorCode =
  | "required"
  | "pickOne"
  | "invalidEmail"
  | "emailTaken"
  | "passwordTooShort"
  | "invalidPhone"
  | "invalidNationalId"
  | "invalidNumber"
  | "invalidYear"
  | "expired"
  | "bioTooShort"
  | "fileMissing"
  | "fileTooLarge"
  | "fileWrongType"
  | "mustAccept"
  /** The account was created but must be confirmed by email first. */
  | "confirmEmail"
  | "weakPassword"
  | "unknown";

/** Errors keyed by field name, e.g. { email: "invalidEmail", "documents.mohLicense": "fileMissing" }. */
export type FieldErrors = Record<string, FieldErrorCode>;

export type SubmitResult = { ok: true; application: PractitionerApplication } | { ok: false; step: OnboardingStep; errors: FieldErrors };

export class PractitionerOnboardingService {
  static readonly MAX_FILE_BYTES = 5 * 1024 * 1024;
  static readonly ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  static readonly MIN_BIO_LENGTH = 80;

  constructor(
    private readonly auth: AuthService,
    private readonly applications: ApplicationStore,
    private readonly documents: DocumentStorage,
  ) {}

  /** Checks one step of the form. An empty result means the step is complete. */
  async validateStep(step: OnboardingStep, d: PractitionerDraft): Promise<FieldErrors> {
    const errors: FieldErrors = {};
    const require = (field: string, value: string) => !Validator.isFilled(value) && (errors[field] = "required");

    switch (step) {
      case "type":
        if (!d.type) errors.type = "pickOne";
        break;

      case "account":
        require("fullNameAr", d.fullNameAr);
        require("fullNameEn", d.fullNameEn);
        if (!d.gender) errors.gender = "pickOne";
        if (!Validator.isEgyptianMobile(d.phone)) errors.phone = "invalidPhone";
        if (!Validator.isEmail(d.email)) errors.email = "invalidEmail";
        else if (await this.auth.isEmailTaken(d.email)) errors.email = "emailTaken";
        if (!Validator.hasMinLength(d.password, AuthService.MIN_PASSWORD_LENGTH)) errors.password = "passwordTooShort";
        break;

      case "profile":
        if (!Validator.isIntegerBetween(d.yearsExperience, 0, 60)) errors.yearsExperience = "invalidNumber";
        if (d.languages.length === 0) errors.languages = "pickOne";
        if (d.specialties.length === 0) errors.specialties = "pickOne";
        if (d.bio.trim().length < PractitionerOnboardingService.MIN_BIO_LENGTH) errors.bio = "bioTooShort";
        break;

      case "credentials": {
        if (!EgyptianNationalId.isValid(d.nationalId)) errors.nationalId = "invalidNationalId";
        if (!d.type) break;
        const policy = PractitionerPolicy.for(d.type);
        const thisYear = new Date().getFullYear();
        for (const field of policy.requiredFields()) {
          const value = d.credentials[field] ?? "";
          const key = `credentials.${field}`;
          if (!Validator.isFilled(value)) errors[key] = "required";
          else if (policy.expiryFields().includes(field) && !Validator.isFutureDate(value)) errors[key] = "expired";
          else if (field === "graduationYear" && !Validator.isIntegerBetween(value, 1960, thisYear)) errors[key] = "invalidYear";
        }
        break;
      }

      case "documents":
        if (!d.type) break;
        for (const doc of PractitionerPolicy.for(d.type).requiredDocuments()) {
          if (!d.documents[doc]) errors[`documents.${doc}`] = "fileMissing";
        }
        break;

      case "review":
        for (const [key, accepted] of Object.entries(d.declarations)) {
          if (!accepted) errors[`declarations.${key}`] = "mustAccept";
        }
        break;
    }
    return errors;
  }

  /** Checks a file before it is attached. Returns an error code, or null if it is fine. */
  checkFile(file: { size: number; type: string }): FieldErrorCode | null {
    if (!PractitionerOnboardingService.ALLOWED_FILE_TYPES.includes(file.type)) return "fileWrongType";
    if (file.size > PractitionerOnboardingService.MAX_FILE_BYTES) return "fileTooLarge";
    return null;
  }

  /** Re-checks every step, creates the account, uploads the documents, then saves the application. */
  async submit(d: PractitionerDraft): Promise<SubmitResult> {
    for (const step of ONBOARDING_STEPS) {
      const errors = await this.validateStep(step, d);
      if (Object.keys(errors).length > 0) return { ok: false, step, errors };
    }

    const registered = await this.auth.registerPractitioner(d.fullNameEn, d.email, d.password);
    if (!registered.ok) return { ok: false, step: "account", errors: { email: registered.error } };
    const account = registered.account;

    // Upload each file now that the account exists (storage rules need a signed-in owner).
    const documents: Partial<Record<DocumentType, DocumentMeta>> = {};
    for (const [doc, file] of Object.entries(d.files) as [DocumentType, File][]) {
      documents[doc] = await this.documents.upload(account.id, doc, file);
    }

    const profile: PractitionerProfile = {
      fullNameAr: d.fullNameAr.trim(),
      fullNameEn: d.fullNameEn.trim(),
      gender: d.gender!,
      phone: d.phone.replace(/[\s-]/g, ""),
      yearsExperience: Number(d.yearsExperience),
      languages: d.languages,
      specialties: d.specialties,
      bio: d.bio.trim(),
    };
    const application = PractitionerApplication.submit({
      id: account.id,
      type: d.type!,
      profile,
      nationalId: EgyptianNationalId.normalize(d.nationalId),
      credentials: d.credentials,
      documents,
      declarations: d.declarations,
    });
    await this.applications.save(application);
    return { ok: true, application };
  }

  findForPractitioner(practitionerId: string): Promise<PractitionerApplication | undefined> {
    return this.applications.findById(practitionerId);
  }
}
