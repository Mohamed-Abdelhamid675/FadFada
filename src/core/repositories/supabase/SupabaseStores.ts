import type { SupabaseClient } from "@supabase/supabase-js";
import { Booking, type BookingRecord } from "../../models/Booking";
import { CallRecord, type CallRecordData } from "../../models/CallRecord";
import { IntakeAnswers, type IntakeRecord } from "../../models/IntakeAnswers";
import { Patient } from "../../models/Patient";
import { PractitionerAccount } from "../../models/PractitionerAccount";
import { PractitionerApplication, type ApplicationRecord } from "../../models/PractitionerApplication";
import { ProviderListing, type ApprovedProviderRow } from "../../models/ProviderListing";
import type { TherapistRecord } from "../../models/Therapist";
import { SessionNote, type SessionNoteRecord } from "../../models/SessionNote";
import { TimeSlot } from "../../models/TimeSlot";
import type { ApplicationStore, BookingStore, CallStore, IntakeStore, PatientStore, PractitionerStore, SessionNoteStore } from "../ports";

/**
 * Supabase (PostgreSQL) versions of every store. Each class turns database rows
 * (snake_case columns) into the app's objects and back. Who may read or change
 * which rows is enforced by the database's security rules (RLS), see supabase/migrations.
 */

/** Throws a readable error if Supabase reported one. */
function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(`Database error: ${result.error.message}`);
  return result.data;
}

interface ProfileRow {
  id: string;
  role: "patient" | "practitioner" | "admin";
  email: string;
  full_name: string;
  nickname: string;
  anonymous_mode: boolean;
  therapist_profile_id: string | null;
  created_at: string;
}

export class SupabasePatientStore implements PatientStore {
  constructor(private readonly db: SupabaseClient) {}

  async findById(id: string) {
    const row = check(await this.db.from("profiles").select("*").eq("id", id).eq("role", "patient").maybeSingle()) as ProfileRow | null;
    return row
      ? Patient.fromRecord({
          id: row.id,
          email: row.email,
          fullName: row.full_name,
          nickname: row.nickname,
          anonymousMode: row.anonymous_mode,
          createdAt: row.created_at,
        })
      : undefined;
  }

  async save(p: Patient) {
    check(
      await this.db.from("profiles").upsert({
        id: p.id,
        role: "patient",
        email: p.email,
        full_name: p.fullName,
        nickname: p.nickname,
        anonymous_mode: p.anonymousMode,
      }),
    );
  }
}

export class SupabasePractitionerStore implements PractitionerStore {
  constructor(private readonly db: SupabaseClient) {}

  async findById(id: string) {
    const row = check(await this.db.from("profiles").select("*").eq("id", id).eq("role", "practitioner").maybeSingle()) as ProfileRow | null;
    return row
      ? PractitionerAccount.fromRecord({
          id: row.id,
          email: row.email,
          fullName: row.full_name,
          therapistProfileId: row.therapist_profile_id ?? undefined,
          createdAt: row.created_at,
        })
      : undefined;
  }

  /** The public profile link (therapist_profile_id) is set by the team, never from here. */
  async save(a: PractitionerAccount) {
    check(await this.db.from("profiles").upsert({ id: a.id, role: "practitioner", email: a.email, full_name: a.fullName }));
  }
}

export class SupabaseIntakeStore implements IntakeStore {
  constructor(private readonly db: SupabaseClient) {}

  async findByPatient(patientId: string) {
    const row = check(await this.db.from("intakes").select("*").eq("patient_id", patientId).maybeSingle());
    if (!row) return undefined;
    const record: IntakeRecord = {
      patientId: row.patient_id,
      safety: row.safety,
      concerns: row.concerns,
      goals: row.goals,
      preferences: row.preferences,
      completedAt: row.completed_at,
    };
    return IntakeAnswers.fromRecord(record);
  }

  async save(answers: IntakeAnswers) {
    const r = answers.toRecord();
    check(
      await this.db.from("intakes").upsert({
        patient_id: r.patientId,
        safety: r.safety,
        concerns: r.concerns,
        goals: r.goals,
        preferences: r.preferences,
        completed_at: r.completedAt,
      }),
    );
  }
}

export class SupabaseApplicationStore implements ApplicationStore {
  constructor(private readonly db: SupabaseClient) {}

  private static toModel(row: Record<string, never>): PractitionerApplication {
    const record: ApplicationRecord = {
      id: row.id,
      type: row.type,
      profile: row.profile,
      nationalId: row.national_id,
      credentials: row.credentials,
      documents: row.documents,
      declarations: row.declarations,
      status: row.status,
      checks: row.checks,
      reviewNote: row.review_note,
      submittedAt: row.submitted_at,
      updatedAt: row.updated_at,
    };
    return PractitionerApplication.fromRecord(record);
  }

  async findById(id: string) {
    const row = check(await this.db.from("providers").select("*").eq("id", id).maybeSingle());
    return row ? SupabaseApplicationStore.toModel(row) : undefined;
  }

  async findAllNewestFirst() {
    const rows = check(await this.db.from("providers").select("*").order("submitted_at", { ascending: false }));
    return (rows ?? []).map(SupabaseApplicationStore.toModel);
  }

  async save(application: PractitionerApplication) {
    const r = application.toRecord();
    check(
      await this.db.from("providers").upsert({
        id: r.id,
        type: r.type,
        profile: r.profile,
        national_id: r.nationalId,
        credentials: r.credentials,
        documents: r.documents,
        declarations: r.declarations,
        status: r.status,
        checks: r.checks,
        review_note: r.reviewNote,
        submitted_at: r.submittedAt,
        updated_at: r.updatedAt,
      }),
    );
  }
}

export class SupabaseBookingStore implements BookingStore {
  constructor(private readonly db: SupabaseClient) {}

  private static toModel(row: Record<string, never>): Booking {
    const record: BookingRecord = {
      id: row.id,
      patientId: row.patient_id,
      therapistId: row.therapist_id,
      start: row.start,
      durationMinutes: row.duration_minutes,
      mode: row.mode,
      priceEGP: row.price_egp,
      status: row.status,
      paymentStatus: row.payment_status,
      createdAt: row.created_at,
    };
    return Booking.fromRecord(record);
  }

  async findById(id: string) {
    const row = check(await this.db.from("bookings").select("*").eq("id", id).maybeSingle());
    return row ? SupabaseBookingStore.toModel(row) : undefined;
  }

  async findByPatient(patientId: string) {
    return (check(await this.db.from("bookings").select("*").eq("patient_id", patientId)) ?? []).map(SupabaseBookingStore.toModel);
  }

  async findByTherapist(therapistId: string) {
    return (check(await this.db.from("bookings").select("*").eq("therapist_id", therapistId)) ?? []).map(SupabaseBookingStore.toModel);
  }

  /** Uses a database function that returns only times, so clients never see each other's bookings. */
  async takenSlots(therapistId: string) {
    const rows = check(await this.db.rpc("taken_slots", { p_therapist_id: therapistId })) as { start: string; duration_minutes: number }[] | null;
    return (rows ?? []).map((r) => new TimeSlot(new Date(r.start), r.duration_minutes));
  }

  async save(booking: Booking) {
    const r = booking.toRecord();
    check(
      await this.db.from("bookings").upsert({
        id: r.id,
        patient_id: r.patientId,
        therapist_id: r.therapistId,
        start: r.start,
        duration_minutes: r.durationMinutes,
        mode: r.mode,
        price_egp: r.priceEGP,
        status: r.status,
        payment_status: r.paymentStatus,
        created_at: r.createdAt,
      }),
    );
  }
}

export class SupabaseCallStore implements CallStore {
  constructor(private readonly db: SupabaseClient) {}

  private static toModel(row: Record<string, never>): CallRecord {
    const data: CallRecordData = {
      id: row.id,
      bookingId: row.booking_id,
      patientId: row.patient_id,
      therapistId: row.therapist_id,
      mode: row.mode,
      startedAt: row.started_at,
      endedAt: row.ended_at,
      endedBy: row.ended_by,
    };
    return CallRecord.fromRecord(data);
  }

  async findById(id: string) {
    const row = check(await this.db.from("calls").select("*").eq("id", id).maybeSingle());
    return row ? SupabaseCallStore.toModel(row) : undefined;
  }

  async findByBooking(bookingId: string) {
    const rows = check(await this.db.from("calls").select("*").eq("booking_id", bookingId).order("started_at"));
    return (rows ?? []).map(SupabaseCallStore.toModel);
  }

  async save(call: CallRecord) {
    const r = call.toRecord();
    check(
      await this.db.from("calls").upsert({
        id: r.id,
        booking_id: r.bookingId,
        patient_id: r.patientId,
        therapist_id: r.therapistId,
        mode: r.mode,
        started_at: r.startedAt,
        ended_at: r.endedAt,
        ended_by: r.endedBy,
      }),
    );
  }
}

/** Approved providers for "Find a therapist", read through a database function that hides private details. */
export class SupabaseProviderDirectory {
  constructor(private readonly db: SupabaseClient) {}

  async loadApproved(): Promise<TherapistRecord[]> {
    const rows = check(await this.db.rpc("approved_providers")) as
      | { id: string; type: ApprovedProviderRow["type"]; profile: ApprovedProviderRow["profile"]; approved_at: string }[]
      | null;
    return (rows ?? []).map((r) => ProviderListing.toTherapistRecord({ id: r.id, type: r.type, profile: r.profile, approvedAt: r.approved_at }));
  }
}

export class SupabaseSessionNoteStore implements SessionNoteStore {
  constructor(private readonly db: SupabaseClient) {}

  async findByBooking(bookingId: string) {
    const row = check(await this.db.from("session_notes").select("*").eq("booking_id", bookingId).maybeSingle()) as Record<string, never> | null;
    if (!row) return undefined;
    const data: SessionNoteRecord = {
      bookingId: row.booking_id,
      patientId: row.patient_id,
      therapistId: row.therapist_id,
      sections: { complaints: row.complaints, diagnosis: row.diagnosis, prescription: row.prescription, exercises: row.exercises },
      status: row.status,
      source: row.source,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      approvedAt: row.approved_at,
    };
    return SessionNote.fromRecord(data);
  }

  async save(note: SessionNote) {
    const r = note.toRecord();
    check(
      await this.db.from("session_notes").upsert({
        booking_id: r.bookingId,
        patient_id: r.patientId,
        therapist_id: r.therapistId,
        complaints: r.sections.complaints,
        diagnosis: r.sections.diagnosis,
        prescription: r.sections.prescription,
        exercises: r.sections.exercises,
        status: r.status,
        source: r.source,
        created_at: r.createdAt,
        updated_at: r.updatedAt,
        approved_at: r.approvedAt,
      }),
    );
  }
}
