/** One line of what was said in a session, for the AI notes. */
export interface TranscriptLine {
  speaker: "patient" | "practitioner";
  text: string;
}

/** The private video room for one booking, and this person's pass into it. */
export interface VideoRoomPass {
  url: string;
  token: string;
  role: "patient" | "practitioner";
}

/**
 * The real video connection (Daily) and the AI note drafting, both run on the server
 * so the API keys never reach the browser. Only available with Supabase.
 */
export interface VideoGateway {
  joinRoom(bookingId: string): Promise<VideoRoomPass>;
  /** Sends the transcript to the AI, which saves a draft note for the provider. */
  draftNotes(bookingId: string, transcript: TranscriptLine[]): Promise<void>;
}
