import { DomainError } from "../errors/DomainError";
import type { Booking } from "../models/Booking";
import { SessionNote, type NoteSection } from "../models/SessionNote";
import type { SessionViewer } from "../models/SessionViewer";
import type { ApplicationStore, BookingStore, SessionNoteStore } from "../repositories/ports";

/** What a screen needs to show the notes of one session. */
export interface SessionNotesView {
  booking: Booking;
  /** Undefined until a draft exists, or (for clients) until the provider approves it. */
  note: SessionNote | undefined;
  /** Only psychiatrists may write prescriptions. */
  canPrescribe: boolean;
}

/**
 * Session notes for both sides. Providers write, edit and approve them;
 * clients only ever see approved notes.
 */
export class SessionNoteService {
  constructor(
    private readonly notes: SessionNoteStore,
    private readonly bookings: BookingStore,
    private readonly applications: ApplicationStore,
  ) {}

  async view(bookingId: string, viewer: SessionViewer): Promise<SessionNotesView> {
    const booking = await this.ownBooking(bookingId, viewer);
    const note = await this.notes.findByBooking(bookingId);
    const visible = viewer.role === "practitioner" || note?.isApproved() ? note : undefined;
    return { booking, note: visible, canPrescribe: await this.canPrescribe(viewer) };
  }

  /** Saves the provider's edits as a draft (creating it if needed). */
  async saveDraft(bookingId: string, viewer: SessionViewer, sections: Partial<Record<NoteSection, string[]>>): Promise<SessionNote> {
    const booking = await this.ownBooking(bookingId, viewer);
    if (viewer.role !== "practitioner") throw new DomainError("callNotAllowed");
    if (!(await this.canPrescribe(viewer))) sections = { ...sections, prescription: [] };
    const note =
      (await this.notes.findByBooking(bookingId)) ??
      SessionNote.draft({ bookingId, patientId: booking.patientId, therapistId: booking.therapistId, source: "provider" });
    note.edit(sections);
    await this.notes.save(note);
    return note;
  }

  /** Saves and approves in one step, so the client can read it. */
  async approve(bookingId: string, viewer: SessionViewer, sections: Partial<Record<NoteSection, string[]>>): Promise<SessionNote> {
    const note = await this.saveDraft(bookingId, viewer, sections);
    note.approve();
    await this.notes.save(note);
    return note;
  }

  private async ownBooking(bookingId: string, viewer: SessionViewer): Promise<Booking> {
    const booking = await this.bookings.findById(bookingId);
    if (!booking || !viewer.owns(booking)) throw new DomainError("callNotAllowed");
    return booking;
  }

  private async canPrescribe(viewer: SessionViewer): Promise<boolean> {
    if (viewer.role !== "practitioner") return false;
    return (await this.applications.findById(viewer.id))?.type === "psychiatrist";
  }
}
