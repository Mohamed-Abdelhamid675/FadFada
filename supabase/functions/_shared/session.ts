import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

export interface SessionContext {
  db: SupabaseClient;
  userId: string;
  role: "patient" | "practitioner";
  booking: { id: string; patient_id: string; therapist_id: string; start: string; duration_minutes: number; status: string };
  displayName: string;
}

/**
 * Who is calling, and the booking they asked about. Uses the caller's own login,
 * so the database's security rules decide whether they may see the booking at all.
 */
export async function loadSession(req: Request, bookingId: unknown): Promise<SessionContext | Response> {
  if (typeof bookingId !== "string" || !bookingId) return json({ error: "bookingId is required" }, 400);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) return json({ error: "Not signed in" }, 401);

  const { data: booking } = await db.from("bookings").select("*").eq("id", bookingId).maybeSingle();
  if (!booking) return json({ error: "Session not found" }, 404);

  const { data: profile } = await db.from("profiles").select("*").eq("id", auth.user.id).single();
  const role = booking.patient_id === auth.user.id ? "patient" : profile?.therapist_profile_id === booking.therapist_id ? "practitioner" : null;
  if (!role) return json({ error: "Not your session" }, 403);

  const displayName = profile?.anonymous_mode && profile.nickname ? profile.nickname : profile?.full_name || "Guest";
  return { db, userId: auth.user.id, role, booking, displayName };
}
