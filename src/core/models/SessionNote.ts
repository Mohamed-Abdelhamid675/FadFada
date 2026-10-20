export const NOTE_SECTIONS = ["complaints", "diagnosis", "prescription", "exercises"] as const;
export type NoteSection = (typeof NOTE_SECTIONS)[number];
export type NoteStatus = "draft" | "approved";
export type NoteSource = "ai" | "provider";

/** The plain shape saved to storage. */
export interface SessionNoteRecord {
  /** Same as the booking id: one note per session. */
  bookingId: string;
  patientId: string;
  therapistId: string;
  sections: Record<NoteSection, string[]>;
  status: NoteStatus;
  /** Who wrote the first draft. */
  source: NoteSource;
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
}

/**
 * The short, structured summary of one session: what the client complained about,
 * the diagnosis, any prescription and the exercises recommended.
 * It may start as an AI draft, but the client only sees it once the provider approves it.
 */
export class SessionNote {
  /** Keeps notes short enough to review at a glance. */
  static readonly MAX_POINTS = 5;
  static readonly MAX_POINT_LENGTH = 140;

  private constructor(private data: SessionNoteRecord) {}

  static draft(input: Pick<SessionNoteRecord, "bookingId" | "patientId" | "therapistId" | "source">, sections: Partial<Record<NoteSection, string[]>> = {}): SessionNote {
    const now = new Date().toISOString();
    return new SessionNote({ ...input, sections: SessionNote.clean(sections), status: "draft", createdAt: now, updatedAt: now, approvedAt: null });
  }

  static fromRecord(data: SessionNoteRecord): SessionNote {
    return new SessionNote({ ...data, sections: SessionNote.clean(data.sections) });
  }

  toRecord(): SessionNoteRecord {
    return structuredClone(this.data);
  }

  get bookingId(): string {
    return this.data.bookingId;
  }
  get patientId(): string {
    return this.data.patientId;
  }
  get therapistId(): string {
    return this.data.therapistId;
  }
  get status(): NoteStatus {
    return this.data.status;
  }
  get source(): NoteSource {
    return this.data.source;
  }
  get approvedAt(): Date | null {
    return this.data.approvedAt ? new Date(this.data.approvedAt) : null;
  }

  points(section: NoteSection): readonly string[] {
    return this.data.sections[section];
  }

  isApproved(): boolean {
    return this.data.status === "approved";
  }

  isEmpty(): boolean {
    return NOTE_SECTIONS.every((s) => this.data.sections[s].length === 0);
  }

  /** Replaces the text. Editing an approved note is not allowed. */
  edit(sections: Partial<Record<NoteSection, string[]>>): void {
    if (this.isApproved()) throw new Error("An approved note cannot be changed.");
    this.data = { ...this.data, sections: SessionNote.clean({ ...this.data.sections, ...sections }), updatedAt: new Date().toISOString() };
  }

  /** The provider signs off: from now on the client can read it. */
  approve(): void {
    if (this.isApproved()) return;
    const now = new Date().toISOString();
    this.data = { ...this.data, status: "approved", updatedAt: now, approvedAt: now };
  }

  /** Trims every point, drops empty ones and enforces the length limits. */
  private static clean(sections: Partial<Record<NoteSection, string[]>>): Record<NoteSection, string[]> {
    const out = {} as Record<NoteSection, string[]>;
    for (const s of NOTE_SECTIONS) {
      out[s] = (sections[s] ?? [])
        .map((p) => p.replace(/\s+/g, " ").trim().slice(0, SessionNote.MAX_POINT_LENGTH))
        .filter(Boolean)
        .slice(0, SessionNote.MAX_POINTS);
    }
    return out;
  }
}
