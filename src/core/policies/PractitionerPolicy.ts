/**
 * What each kind of professional must provide before they can see clients, and
 * which checks the team runs. Based on Egyptian practice rules:
 *
 * - Psychiatrists are physicians: Medical Syndicate membership plus a Ministry of
 *   Health licence and a psychiatry specialty qualification.
 * - Psychotherapists / clinical psychologists need a Ministry of Health licence to
 *   practise psychotherapy (Mental Health Law 71 of 2009) and a recognised degree.
 * - Life coaches are not licensed clinicians: they need an accredited coaching
 *   certification and may not treat mental illness.
 *
 * Confirm the exact requirements with an Egyptian lawyer before launch.
 */

export type PractitionerType = "psychiatrist" | "psychotherapist" | "coach";
export const PRACTITIONER_TYPES: PractitionerType[] = ["psychiatrist", "psychotherapist", "coach"];

/** Information typed into the form. */
export type CredentialField =
  | "mohLicenseNumber"
  | "licenseExpiry"
  | "syndicateNumber"
  | "qualification"
  | "university"
  | "graduationYear"
  | "certificationBody"
  | "certificationId"
  | "certificationExpiry";

/** Files the applicant uploads. */
export type DocumentType =
  | "nationalIdFront"
  | "nationalIdBack"
  | "profilePhoto"
  | "mohLicense"
  | "syndicateCard"
  | "degreeCertificate"
  | "coachingCertificate";

/** Checks the team runs by hand before approving. */
export type VerificationCheckId = "identity" | "mohLicense" | "medicalSyndicate" | "qualification" | "coachingCertification" | "interview";

export abstract class PractitionerPolicy {
  /** Documents everyone must upload. */
  private static readonly COMMON_DOCUMENTS: DocumentType[] = ["nationalIdFront", "nationalIdBack", "profilePhoto"];

  abstract readonly type: PractitionerType;
  /** Licensed clinicians may treat conditions such as depression or trauma; coaches may not. */
  abstract readonly canTreatClinicalConditions: boolean;

  protected abstract specificFields(): CredentialField[];
  protected abstract specificDocuments(): DocumentType[];
  protected abstract specificChecks(): VerificationCheckId[];

  requiredFields(): CredentialField[] {
    return this.specificFields();
  }

  requiredDocuments(): DocumentType[] {
    return [...PractitionerPolicy.COMMON_DOCUMENTS, ...this.specificDocuments()];
  }

  /** Every application gets an identity check first and an interview last. */
  verificationChecks(): VerificationCheckId[] {
    return ["identity", ...this.specificChecks(), "interview"];
  }

  /** Fields that hold a date which must still be in the future. */
  expiryFields(): CredentialField[] {
    return this.requiredFields().filter((f) => f === "licenseExpiry" || f === "certificationExpiry");
  }

  /** Picks the right policy for a practitioner type. */
  static for(type: PractitionerType): PractitionerPolicy {
    return POLICIES[type];
  }
}

class PsychiatristPolicy extends PractitionerPolicy {
  readonly type = "psychiatrist" as const;
  readonly canTreatClinicalConditions = true;

  protected specificFields(): CredentialField[] {
    return ["syndicateNumber", "mohLicenseNumber", "licenseExpiry", "qualification", "university", "graduationYear"];
  }
  protected specificDocuments(): DocumentType[] {
    return ["syndicateCard", "mohLicense", "degreeCertificate"];
  }
  protected specificChecks(): VerificationCheckId[] {
    return ["medicalSyndicate", "mohLicense", "qualification"];
  }
}

class PsychotherapistPolicy extends PractitionerPolicy {
  readonly type = "psychotherapist" as const;
  readonly canTreatClinicalConditions = true;

  protected specificFields(): CredentialField[] {
    return ["mohLicenseNumber", "licenseExpiry", "qualification", "university", "graduationYear"];
  }
  protected specificDocuments(): DocumentType[] {
    return ["mohLicense", "degreeCertificate"];
  }
  protected specificChecks(): VerificationCheckId[] {
    return ["mohLicense", "qualification"];
  }
}

class CoachPolicy extends PractitionerPolicy {
  readonly type = "coach" as const;
  readonly canTreatClinicalConditions = false;

  protected specificFields(): CredentialField[] {
    return ["certificationBody", "certificationId", "certificationExpiry"];
  }
  protected specificDocuments(): DocumentType[] {
    return ["coachingCertificate"];
  }
  protected specificChecks(): VerificationCheckId[] {
    return ["coachingCertification"];
  }
}

const POLICIES: Record<PractitionerType, PractitionerPolicy> = {
  psychiatrist: new PsychiatristPolicy(),
  psychotherapist: new PsychotherapistPolicy(),
  coach: new CoachPolicy(),
};
