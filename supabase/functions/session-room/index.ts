import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { corsHeaders, json, loadSession } from "../_shared/session.ts";

/**
 * Gives a client or provider the private Daily video room for their booking, plus a
 * personal access token. The provider joins as the room owner, so only they can start
 * or stop transcription. Needs the DAILY_API_KEY secret.
 */
const DAILY_API = "https://api.daily.co/v1";

async function daily(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${DAILY_API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${Deno.env.get("DAILY_API_KEY")}`, "Content-Type": "application/json", ...init.headers },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (!Deno.env.get("DAILY_API_KEY")) return json({ error: "Video is not set up yet (DAILY_API_KEY missing)." }, 503);

  const { bookingId } = await req.json().catch(() => ({}));
  const session = await loadSession(req, bookingId);
  if (session instanceof Response) return session;
  const { booking, role, displayName } = session;
  if (booking.status === "cancelled") return json({ error: "This session was cancelled." }, 409);

  // The room closes two hours after the session's scheduled end.
  const end = new Date(booking.start).getTime() + booking.duration_minutes * 60_000;
  const exp = Math.floor(Math.max(end, Date.now()) / 1000) + 2 * 60 * 60;
  const name = `fadfada-${booking.id}`.replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 120);

  let room = await daily(`/rooms/${name}`);
  if (room.status === 404) {
    room = await daily("/rooms", {
      method: "POST",
      body: JSON.stringify({ name, privacy: "private", properties: { exp, eject_at_room_exp: true, enable_chat: true } }),
    });
  }
  if (!room.ok) return json({ error: `Could not open the video room (${room.status}).` }, 502);
  const { url } = await room.json();

  const token = await daily("/meeting-tokens", {
    method: "POST",
    body: JSON.stringify({
      properties: { room_name: name, user_name: displayName, exp, is_owner: role === "practitioner" },
    }),
  });
  if (!token.ok) return json({ error: `Could not create a video pass (${token.status}).` }, 502);

  return json({ url, token: (await token.json()).token, role });
});
