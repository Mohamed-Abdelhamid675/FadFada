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
  /** Set for approved practitioners whose public profile is live, so clients have booked with them. */
  therapistProfileId?: string;
}

export const DEMO_PATIENT: DemoPatient = { id: "pat_demo", email: "patient@fadfada.test", fullName: "Mona Ali" };

export const DEMO_PRACTITIONERS: DemoPractitioner[] = [
  {
    // Approved and live: this is Dr. Nour's own account, so she sees her clients' appointments and call history.
    id: "prc_demo_live",
    email: "nour@fadfada.test",
    type: "psychotherapist",
    profile: {
      fullNameAr: "د. نور الهدى سليمان",
      fullNameEn: "Dr. Nour El-Hoda Soliman",
      gender: "female",
      phone: "01098765432",
      yearsExperience: 12,
      languages: ["ar", "en"],
      specialties: ["anxiety", "depression", "selfEsteem"],
      bio: "Clinical psychologist working with anxiety and depression using cognitive behavioural therapy, with a clear practical step after every session.",
    },
    nationalId: "28406220100028",
    credentials: {
      mohLicenseNumber: "MOH-PT-10442",
      licenseExpiry: "2028-03-31",
      qualification: "PhD Clinical Psychology",
      university: "Cairo University",
      graduationYear: "2011",
    },
    status: "approved",
    checks: { identity: "passed", mohLicense: "passed", qualification: "passed", interview: "passed" },
    reviewNote: "",
    therapistProfileId: "th-nour",
  },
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

/** Sample sessions for the test client, placed relative to the day the test data is created. */
export interface DemoAppointment {
  id: string;
  therapistId: string;
  /** Negative = in the past. */
  daysFromNow: number;
  hour: number;
  status: "confirmed" | "completed" | "missed" | "cancelled";
  mode: "video" | "audio";
  /** Length of each call held, in minutes. Two calls = the connection dropped and they reconnected. */
  callMinutes: number[];
  /** Which client booked it. Defaults to the main test client. */
  patientId?: string;
}

/** Other clients of Dr. Nour, so her appointments page has more than one client. They cannot sign in. */
export const DEMO_EXTRA_CLIENTS = [
  { id: "pat_demo_c1", email: "client.ahmed@fadfada.test", fullName: "Ahmed Kamal", nickname: "", anonymousMode: false },
  { id: "pat_demo_c2", email: "client.yasmine@fadfada.test", fullName: "Yasmine Adel", nickname: "Sunrise", anonymousMode: true },
];

export const DEMO_APPOINTMENTS: DemoAppointment[] = [
  { id: "bkg_demo_c1a", patientId: "pat_demo_c1", therapistId: "th-nour", daysFromNow: -20, hour: 19, status: "completed", mode: "video", callMinutes: [52] },
  { id: "bkg_demo_c1b", patientId: "pat_demo_c1", therapistId: "th-nour", daysFromNow: -6, hour: 19, status: "completed", mode: "video", callMinutes: [45] },
  { id: "bkg_demo_c1c", patientId: "pat_demo_c1", therapistId: "th-nour", daysFromNow: 1, hour: 19, status: "confirmed", mode: "video", callMinutes: [] },
  { id: "bkg_demo_c2a", patientId: "pat_demo_c2", therapistId: "th-nour", daysFromNow: -13, hour: 20, status: "missed", mode: "audio", callMinutes: [] },
  { id: "bkg_demo_c2b", patientId: "pat_demo_c2", therapistId: "th-nour", daysFromNow: -4, hour: 20, status: "completed", mode: "audio", callMinutes: [50] },
  { id: "bkg_demo_c2c", patientId: "pat_demo_c2", therapistId: "th-nour", daysFromNow: 3, hour: 20, status: "confirmed", mode: "audio", callMinutes: [] },
  { id: "bkg_demo_0a", therapistId: "th-salma", daysFromNow: -42, hour: 17, status: "completed", mode: "video", callMinutes: [46] },
  { id: "bkg_demo_0b", therapistId: "th-salma", daysFromNow: -35, hour: 17, status: "completed", mode: "video", callMinutes: [50] },
  { id: "bkg_demo_0c", therapistId: "th-nour", daysFromNow: -28, hour: 18, status: "missed", mode: "video", callMinutes: [] },
  { id: "bkg_demo_1", therapistId: "th-nour", daysFromNow: -21, hour: 18, status: "completed", mode: "video", callMinutes: [50] },
  { id: "bkg_demo_2", therapistId: "th-nour", daysFromNow: -14, hour: 18, status: "completed", mode: "video", callMinutes: [12, 37] },
  { id: "bkg_demo_3", therapistId: "th-mariam", daysFromNow: -9, hour: 11, status: "missed", mode: "audio", callMinutes: [] },
  { id: "bkg_demo_4", therapistId: "th-nour", daysFromNow: -7, hour: 18, status: "completed", mode: "audio", callMinutes: [48] },
  { id: "bkg_demo_5", therapistId: "th-youssef", daysFromNow: -3, hour: 10, status: "cancelled", mode: "video", callMinutes: [] },
  { id: "bkg_demo_6", therapistId: "th-nour", daysFromNow: 2, hour: 18, status: "confirmed", mode: "video", callMinutes: [] },
  { id: "bkg_demo_7", therapistId: "th-youssef", daysFromNow: 6, hour: 10, status: "confirmed", mode: "audio", callMinutes: [] },
];
