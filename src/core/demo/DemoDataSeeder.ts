import { DEMO_APPOINTMENTS, DEMO_EXTRA_CLIENTS, DEMO_PASSWORD, DEMO_PATIENT, DEMO_PRACTITIONERS, type DemoPractitioner } from "@/data/demoAccounts";
import { therapistRecords } from "@/data/therapists.mock";
import { DateUtils } from "@/lib/utils/DateUtils";
import type { LocalAuthGateway } from "../auth/LocalAuthGateway";
import { Booking } from "../models/Booking";
import { CallRecord } from "../models/CallRecord";
import { Patient } from "../models/Patient";
import { PractitionerAccount } from "../models/PractitionerAccount";
import { PractitionerApplication, type DocumentMeta } from "../models/PractitionerApplication";
import { PractitionerPolicy } from "../policies/PractitionerPolicy";
import type { ApplicationStore, BookingStore, CallStore, PatientStore, PractitionerStore } from "../repositories/ports";

/**
 * PREVIEW MODE ONLY. Fills the browser's storage with test accounts and sample sessions,
 * so every screen can be tried without signing up by hand. Not used with Supabase.
 */
export class DemoDataSeeder {
  /** Bump this when the demo data changes. Older preview data in the browser is then replaced. */
  private static readonly VERSION = "5";
  private static readonly MARKER_KEY = "hc.demo.version";

  constructor(
    private readonly auth: LocalAuthGateway,
    private readonly patients: PatientStore,
    private readonly practitioners: PractitionerStore,
    private readonly applications: ApplicationStore,
    private readonly bookings: BookingStore,
    private readonly calls: CallStore,
  ) {}

  /** Adds the test data once per browser. Safe to call on every page load. */
  async seedIfNeeded(): Promise<void> {
    if (typeof window === "undefined") return;
    const version = window.localStorage.getItem(DemoDataSeeder.MARKER_KEY);
    if (version === DemoDataSeeder.VERSION) return;
    // Older preview data used a different format, so start clean.
    if (version) this.clearAll();
    await this.seed();
    window.localStorage.setItem(DemoDataSeeder.MARKER_KEY, DemoDataSeeder.VERSION);
  }

  /** Deletes ALL app data in this browser (accounts, bookings, applications) and adds the test data again. */
  async reset(): Promise<void> {
    this.clearAll();
    await this.auth.signOut();
    await this.seedIfNeeded();
  }

  private clearAll(): void {
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith("hc.")) window.localStorage.removeItem(key);
    }
  }

  private async seed(): Promise<void> {
    await this.auth.register(DEMO_PATIENT.id, DEMO_PATIENT.email, DEMO_PASSWORD);
    await this.patients.save(Patient.create({ ...DEMO_PATIENT, nickname: "", anonymousMode: false }));

    for (const demo of DEMO_PRACTITIONERS) await this.seedPractitioner(demo);

    // These clients cannot sign in; they exist so practitioners have more than one client.
    for (const client of DEMO_EXTRA_CLIENTS) await this.patients.save(Patient.create(client));

    await this.seedAppointments();
  }

  private async seedPractitioner(demo: DemoPractitioner): Promise<void> {
    await this.auth.register(demo.id, demo.email, DEMO_PASSWORD);
    await this.practitioners.save(
      PractitionerAccount.create({ id: demo.id, email: demo.email, fullName: demo.profile.fullNameEn, therapistProfileId: demo.therapistProfileId }),
    );

    const now = new Date().toISOString();
    const documents = Object.fromEntries(
      PractitionerPolicy.for(demo.type)
        .requiredDocuments()
        .map((doc): [string, DocumentMeta] => [doc, { name: `${doc}.pdf`, size: 240_000, type: "application/pdf", uploadedAt: now }]),
    );
    await this.applications.save(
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

  /** Past and upcoming sessions, with call history for the completed ones. */
  private async seedAppointments(): Promise<void> {
    for (const a of DEMO_APPOINTMENTS) {
      const patientId = a.patientId ?? DEMO_PATIENT.id;
      const therapist = therapistRecords.find((t) => t.id === a.therapistId)!;
      const start = DateUtils.atHour(DateUtils.addDays(new Date(), a.daysFromNow), a.hour);
      await this.bookings.save(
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
      for (const [i, minutes] of a.callMinutes.entries()) {
        const call = CallRecord.start({ id: `${a.id}_call_${i + 1}`, bookingId: a.id, patientId, therapistId: a.therapistId, mode: a.mode }, callStart);
        const callEnd = new Date(callStart.getTime() + minutes * 60_000);
        call.end(i === a.callMinutes.length - 1 ? "practitioner" : "system", callEnd);
        await this.calls.save(call);
        callStart = new Date(callEnd.getTime() + 2 * 60_000);
      }
    }
  }
}
