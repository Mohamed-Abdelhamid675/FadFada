import type { ApplicationStatus, CheckResult, PractitionerProfile } from "@/core/models/PractitionerApplication";
import type { CredentialField, PractitionerType, VerificationCheckId } from "@/core/policies/PractitionerPolicy";

/**
 * TEST ACCOUNTS for trying the app on your own computer. Every account uses the same password.
 * These are made-up people; delete this file (and DemoDataSeeder) before real launch.
 */
export const DEMO_PASSWORD = "Demo1234!";

export interface DemoPatient {
  id: string;
  email: string;
  fullName: string;
}

export interface DemoPractitioner {
  id: string;
  email: string;
  type: PractitionerType;
  profile: PractitionerProfile;
  nationalId: string;
  credentials: Partial<Record<CredentialField, string>>;
  status: ApplicationStatus;
  checks: Partial<Record<VerificationCheckId, CheckResult>>;
  reviewNote: string;
}

export const DEMO_PATIENT: DemoPatient = { id: "pat_demo", email: "patient@fadfada.test", fullName: "Mona Ali" };

export const DEMO_PRACTITIONERS: DemoPractitioner[] = [
  {
    // Just applied: nothing checked yet.
    id: "prc_demo_pending",
    email: "doctor.pending@fadfada.test",
    type: "psychiatrist",
    profile: {
      fullNameAr: "د. هاني رشدي",
      fullNameEn: "Dr. Hany Roshdy",
      gender: "male",
      phone: "01001234567",
      yearsExperience: 14,
      languages: ["ar", "en"],
      specialties: ["anxiety", "depression"],
      bio: "Consultant psychiatrist with fourteen years of experience treating anxiety and mood disorders in adults, using evidence-based psychotherapy.",
    },
    nationalId: "28204120100013",
    credentials: {
      syndicateNumber: "184522",
      mohLicenseNumber: "MOH-PSY-20931",
      licenseExpiry: "2028-12-31",
      qualification: "MD Psychiatry",
      university: "Ain Shams University",
      graduationYear: "2012",
    },
    status: "underReview",
    checks: {},
    reviewNote: "",
  },
  {
    // Halfway: identity and licence verified, two checks left. Also has a gender mismatch on the ID to show the warning.
    id: "prc_demo_progress",
    email: "therapist.review@fadfada.test",
    type: "psychotherapist",
    profile: {
      fullNameAr: "ريم عادل",
      fullNameEn: "Reem Adel",
      gender: "female",
      phone: "01112345678",
      yearsExperience: 6,
      languages: ["ar"],
      specialties: ["relationships", "family", "selfEsteem"],
      bio: "Licensed psychotherapist working with couples and families, focusing on communication, conflict resolution and rebuilding trust.",
    },
    nationalId: "29107180200031",
    credentials: {
      mohLicenseNumber: "MOH-PT-55410",
      licenseExpiry: "2027-09-30",
      qualification: "MSc Clinical Psychology",
      university: "Alexandria University",
      graduationYear: "2018",
    },
    status: "underReview",
    checks: { identity: "passed", mohLicense: "passed" },
    reviewNote: "",
  },
  {
    // The team asked for more information.
    id: "prc_demo_info",
    email: "therapist.info@fadfada.test",
    type: "psychotherapist",
    profile: {
      fullNameAr: "عمرو سامي",
      fullNameEn: "Amr Samy",
      gender: "male",
      phone: "01212345678",
      yearsExperience: 3,
      languages: ["ar", "en"],
      specialties: ["stress", "anxiety"],
      bio: "Psychotherapist supporting university students and young professionals with stress, anxiety and burnout using CBT techniques.",
    },
    nationalId: "29505032101011",
    credentials: {
      mohLicenseNumber: "MOH-PT-61822",
      licenseExpiry: "2027-03-31",
      qualification: "MA Counselling Psychology",
      university: "Cairo University",
      graduationYear: "2021",
    },
    status: "needsInfo",
    checks: { identity: "passed", mohLicense: "failed" },
    reviewNote: "The licence photo is unclear and the number could not be found in the register. Please upload a clearer copy.",
  },
  {
    // Fully verified and approved.
    id: "prc_demo_approved",
    email: "coach.approved@fadfada.test",
    type: "coach",
    profile: {
      fullNameAr: "لينا فاروق",
      fullNameEn: "Lina Farouk",
      gender: "female",
      phone: "01512345678",
      yearsExperience: 8,
      languages: ["ar", "en"],
      specialties: ["career", "stress"],
      bio: "ICF-certified career coach helping professionals set clear goals, manage workload and make confident career decisions.",
    },
    nationalId: "28911250100026",
    credentials: { certificationBody: "International Coaching Federation (ICF)", certificationId: "ICF-PCC-88213", certificationExpiry: "2027-06-30" },
    status: "approved",
    checks: { identity: "passed", coachingCertification: "passed", interview: "passed" },
    reviewNote: "",
  },
];
