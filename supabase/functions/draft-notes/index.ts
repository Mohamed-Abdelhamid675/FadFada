import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Anthropic from "npm:@anthropic-ai/sdk";
import { corsHeaders, json, loadSession } from "../_shared/session.ts";

/**
 * Turns a session transcript into a short draft note for the provider to review.
 * Only the session's provider may call it. The draft is saved with status "draft",
 * so the client sees nothing until the provider approves it. Needs ANTHROPIC_API_KEY.
 */
const MAX_POINTS = 5;
const MAX_TRANSCRIPT_CHARS = 400_000;

const NOTE_SCHEMA = {
  type: "object",
  properties: {
    complaints: { type: "array", items: { type: "string" } },
    diagnosis: { type: "array", items: { type: "string" } },
    prescription: { type: "array", items: { type: "string" } },
    exercises: { type: "array", items: { type: "string" } },
  },
  required: ["complaints", "diagnosis", "prescription", "exercises"],
  additionalProperties: false,
};

const SYSTEM = `You write session notes for a licensed mental health provider on Fadfada, an online therapy platform in Egypt. You get the transcript of one session between the provider and their client. The provider will review and edit your draft before the client sees it.

Fill four lists:
- complaints: what the client said they are struggling with.
- diagnosis: the provider's assessment or diagnosis, only as the provider stated it in the session. Never add a diagnosis of your own.
- prescription: medication the provider explicitly prescribed or changed, with dose and timing as said. Leave empty if none was clearly prescribed.
- exercises: exercises, homework or practices the provider recommended.

Style: at most ${MAX_POINTS} points per list, each one short phrase of about 12 words or fewer, plain words the client can understand, no filler. Write in the language the session was mostly held in (Egyptian Arabic sessions get Arabic notes). Include only what was actually said; when unsure, leave it out so the provider can add it. Leave a list empty rather than guessing.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return json({ error: "AI notes are not set up yet (ANTHROPIC_API_KEY missing)." }, 503);

  const body = await req.json().catch(() => ({}));
  const session = await loadSession(req, body.bookingId);
  if (session instanceof Response) return session;
  const { db, booking, role, userId } = session;
  if (role !== "practitioner") return json({ error: "Only the provider can draft notes." }, 403);

  const lines: { speaker: string; text: string }[] = Array.isArray(body.transcript) ? body.transcript : [];
  const transcript = lines
    .filter((l) => typeof l?.text === "string" && l.text.trim())
    .map((l) => `${l.speaker === "practitioner" ? "Provider" : "Client"}: ${l.text.trim()}`)
    .join("\n")
    .slice(-MAX_TRANSCRIPT_CHARS);
  if (!transcript) return json({ error: "The transcript is empty." }, 400);

  const { data: existing } = await db.from("session_notes").select("status").eq("booking_id", booking.id).maybeSingle();
  if (existing?.status === "approved") return json({ error: "These notes are already approved." }, 409);

  const { data: provider } = await db.from("providers").select("type").eq("id", userId).maybeSingle();
  const canPrescribe = provider?.type === "psychiatrist";

  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: { type: "json_schema", schema: NOTE_SCHEMA } },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `${canPrescribe ? "" : "This provider is not a psychiatrist and cannot prescribe: leave prescription empty.\n\n"}<transcript>\n${transcript}\n</transcript>`,
      },
    ],
  } as Parameters<typeof client.beta.messages.create>[0]);

  if (response.stop_reason === "refusal") return json({ error: "The AI could not draft notes for this session." }, 422);
  const text = response.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") return json({ error: "The AI returned no notes." }, 502);

  const parsed = JSON.parse(text.text) as Record<"complaints" | "diagnosis" | "prescription" | "exercises", string[]>;
  const clean = (points: string[]) => points.map((p) => p.trim()).filter(Boolean).slice(0, MAX_POINTS);
  const now = new Date().toISOString();
  const row = {
    booking_id: booking.id,
    patient_id: booking.patient_id,
    therapist_id: booking.therapist_id,
    complaints: clean(parsed.complaints),
    diagnosis: clean(parsed.diagnosis),
    prescription: canPrescribe ? clean(parsed.prescription) : [],
    exercises: clean(parsed.exercises),
    status: "draft",
    source: "ai",
    updated_at: now,
  };
  const { error } = await db.from("session_notes").upsert(existing ? row : { ...row, created_at: now });
  if (error) return json({ error: error.message }, 500);
  return json({ ok: true });
});
