import { DEMO_APPOINTMENTS, DEMO_EXTRA_CLIENTS, DEMO_PASSWORD, DEMO_PATIENT, DEMO_PRACTITIONERS, type DemoPractitioner } from "@/data/demoAccounts";
import { therapistRecords } from "@/data/therapists.mock";
import { DateUtils } from "@/lib/utils/DateUtils";
import { PasswordHasher } from "@/lib/utils/PasswordHasher";
import { Booking } from "../models/Booking";
import { CallRecord } from "../models/CallRecord";
import { Patient } from "../models/Patient";
import { PractitionerAccount } from "../models/PractitionerAccount";
import { PractitionerApplication, type DocumentMeta } from "../models/PractitionerApplication";
import { PractitionerPolicy } from "../policies/PractitionerPolicy";
import type { ApplicationRepository } from "../repositories/ApplicationRepository";
import type { BookingRepository } from "../repositories/BookingRepository";
import type { CallRepository } from "../repositories/CallRepository";
import type { PatientRepository } from "../repositories/PatientRepository";
import type { PractitionerRepository } from "../repositories/PractitionerRepository";
import type { SessionStore } from "../services/SessionStore";

/**
 * Fills the browser's storage with test accounts the first time the app opens,
 * so every screen can be tried without signing up by hand. Preview only.
 */
export class DemoDataSeeder {
  /** Bump this when the demo data changes, so browsers pick up the new version. */
  private static readonly VERSION = "4";
  private static readonly MARKER_KEY = "hc.demo.version";

  constructor(
    private readonly patients: PatientRepository,
    private readonly practitioners: PractitionerRepository,
    private readonly applications: ApplicationRepository,
    private readonly bookings: BookingRepository,
    private readonly calls: CallRepository,
    private readonly session: SessionStore,
  ) {}

  /** Adds the demo accounts once per browser. Safe to call on every page load. */
  async seedIfNeeded(): Promise<void> {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(DemoDataSeeder.MARKER_KEY) === DemoDataSeeder.VERSION) return;
    await this.seed();
    window.localStorage.setItem(DemoDataSeeder.MARKER_KEY, DemoDataSeeder.VERSION);
  }

  /** Deletes ALL app data in this browser (accounts, bookings, applications) and adds the demo accounts again. */
  async reset(): Promise<void> {
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith("hc.")) window.localStorage.removeItem(key);
    }
    this.session.set(null);
    await this.seedIfNeeded();
  }

  private async seed(): Promise<void> {
    if (!this.patients.findByEmail(DEMO_PATIENT.email)) {
      this.patients.save(
        Patient.create({
          ...DEMO_PATIENT,
          nickname: "",
          anonymousMode: false,
          passwordHash: await PasswordHasher.hash(DEMO_PASSWORD, DEMO_PATIENT.id),
        }),
      );
    }
    for (const demo of DEMO_PRACTITIONERS) {
      if (this.practitioners.findByEmail(demo.email)) continue;
      await this.seedPractitioner(demo);
    }
    for (const client of DEMO_EXTRA_CLIENTS) {
      // No password: these clients exist only so practitioners have more than one client.
      if (!this.patients.findById(client.id)) this.patients.save(Patient.create({ ...client, passwordHash: "" }));
    }
    this.seedAppointments();
  }

  /** Past and upcoming sessions for the test client, with call history for the completed ones. */
  private seedAppointments(): void {
    for (const a of DEMO_APPOINTMENTS) {
      if (this.bookings.findById(a.id)) continue; // already added earlier
      const patientId = a.patientId ?? DEMO_PATIENT.id;
      const therapist = therapistRecords.find((t) => t.id === a.therapistId)!;
      const start = DateUtils.atHour(DateUtils.addDays(new Date(), a.daysFromNow), a.hour);
      this.bookings.save(
        Booking.fromRecord({
          id: a.id,
          patientId,
          therapistId: a.therapistId,
          start: start.toISOString(),
          durationMinutes: therapist.sessionMinutes,
          mode: a.mode,
          priceEGP: therapist.priceEGP,
          status: a.status,
          paymentStatus: a.status === "cancelled" ? "refunded" : a.status === "confirmed" ? "pending" : "paid",
          createdAt: DateUtils.addDays(start, -5).toISOString(),
        }),
      );

      // Calls follow one another, with a two-minute gap when someone reconnects.
      let callStart = new Date(start.getTime() + 60_000);
      a.callMinutes.forEach((minutes, i) => {
        const call = CallRecord.start(
          { id: `${a.id}_call_${i + 1}`, bookingId: a.id, patientId, therapistId: a.therapistId, mode: a.mode },
          callStart,
        );
        const callEnd = new Date(callStart.getTime() + minutes * 60_000);
        call.end(i === a.callMinutes.length - 1 ? "practitioner" : "system", callEnd);
        this.calls.save(call);
        callStart = new Date(callEnd.getTime() + 2 * 60_000);
      });
    }
  }

  private async seedPractitioner(demo: DemoPractitioner): Promise<void> {
    this.practitioners.save(
      PractitionerAccount.create({
        id: demo.id,
        email: demo.email,
        fullName: demo.profile.fullNameEn,
        passwordHash: await PasswordHasher.hash(DEMO_PASSWORD, demo.id),
        therapistProfileId: demo.therapistProfileId,
      }),
    );

    const now = new Date().toISOString();
    const documents = Object.fromEntries(
      PractitionerPolicy.for(demo.type)
        .requiredDocuments()
        .map((doc): [string, DocumentMeta] => [doc, { name: `${doc}.pdf`, size: 240_000, type: "application/pdf", uploadedAt: now }]),
    );
    this.applications.save(
      PractitionerApplication.fromRecord({
        id: demo.id,
        type: demo.type,
        profile: demo.profile,
        nationalId: demo.nationalId,
        credentials: demo.credentials,
        documents,
        declarations: { accurate: true, consentToChecks: true, codeOfConduct: true, noPrescribing: true },
        status: demo.status,
        checks: demo.checks,
        reviewNote: demo.reviewNote,
        submittedAt: now,
        updatedAt: now,
      }),
    );
  }
}
