import type { SupabaseClient } from "@supabase/supabase-js";
import type { TranscriptLine, VideoGateway, VideoRoomPass } from "./VideoGateway";

/** Calls the session-room and draft-notes Edge Functions (see supabase/functions). */
export class SupabaseVideoGateway implements VideoGateway {
  constructor(private readonly db: SupabaseClient) {}

  async joinRoom(bookingId: string): Promise<VideoRoomPass> {
    return this.call<VideoRoomPass>("session-room", { bookingId });
  }

  async draftNotes(bookingId: string, transcript: TranscriptLine[]): Promise<void> {
    await this.call("draft-notes", { bookingId, transcript });
  }

  private async call<T>(name: string, body: Record<string, unknown>): Promise<T> {
    const { data, error } = await this.db.functions.invoke(name, { body });
    if (error) {
      // The function's own message (e.g. "Video is not set up yet") is in the response body.
      const context = (error as { context?: Response }).context;
      const detail = context ? await context.json().catch(() => null) : null;
      throw new Error(detail?.error ?? error.message);
    }
    return data as T;
  }
}
