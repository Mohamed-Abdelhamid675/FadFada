"use client";

import { useEffect, useState } from "react";
import { services } from "@/core/container";
import { DomainError, type DomainErrorCode } from "@/core/errors/DomainError";
import { NOTE_SECTIONS, SessionNote, type NoteSection } from "@/core/models/SessionNote";
import type { SessionNotesView } from "@/core/services/SessionNoteService";
import { useSessionViewer } from "@/hooks/useSessionViewer";
import { useTranslator } from "@/i18n/LocaleProvider";
import { Badge } from "../ui/Badge";
import { Button, ButtonLink } from "../ui/Button";
import { Card } from "../ui/Card";
import { useConfirm } from "../ui/ConfirmDialog";
import { TextInput } from "../ui/form";
import { useCounterpart } from "./Counterpart";

type Sections = Record<NoteSection, string[]>;

function sectionsOf(note: SessionNote | undefined): Sections {
  return Object.fromEntries(NOTE_SECTIONS.map((s) => [s, [...(note?.points(s) ?? [])]])) as Sections;
}

/** One session's notes: an editor for the provider, a read-only summary for the client. */
export function SessionNotesPage({ bookingId }: { bookingId: string }) {
  const tr = useTranslator();
  const { viewer, ready } = useSessionViewer();
  const [view, setView] = useState<SessionNotesView | null>(null);
  const [clientName, setClientName] = useState("");
  const [error, setError] = useState<DomainErrorCode | null>(null);

  useEffect(() => {
    if (!viewer) return;
    void (async () => {
      try {
        const v = await services.notes.view(bookingId, viewer);
        setClientName(await services.calls.clientNameFor(v.booking));
        setView(v);
      } catch (e) {
        if (e instanceof DomainError) setError(e.code);
        else throw e;
      }
    })();
  }, [viewer, bookingId]);

  if (ready && (!viewer || error)) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <p className="mb-5">{error ? tr.t.booking.errors[error] : tr.t.bookings.signInNeeded}</p>
        <ButtonLink href={viewer ? viewer.historyPath : "/signin"}>{viewer ? tr.t.notes.back : tr.t.nav.signIn}</ButtonLink>
      </Card>
    );
  }
  if (!viewer || !view) return null;

  return viewer.role === "practitioner" ? (
    <NotesEditor view={view} clientName={clientName} onChange={(note) => setView({ ...view, note })} />
  ) : (
    <NotesSummary view={view} clientName={clientName} />
  );
}

function NotesHeader({ view, clientName, badge }: { view: SessionNotesView; clientName: string; badge?: React.ReactNode }) {
  const tr = useTranslator();
  const { viewer } = useSessionViewer();
  const other = useCounterpart(view.booking, viewer!, clientName);
  return (
    <div className="space-y-2">
      <ButtonLink href={viewer!.historyPath} variant="ghost" size="sm">
        {tr.t.notes.back}
      </ButtonLink>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{tr.t.notes.title}</h1>
        {badge}
      </div>
      <p className="text-muted">{tr.format(tr.t.notes.sessionOn, { date: tr.date(view.booking.slot.start), name: other.name })}</p>
    </div>
  );
}

/** What the client sees: only approved notes, as short lists. */
function NotesSummary({ view, clientName }: { view: SessionNotesView; clientName: string }) {
  const tr = useTranslator();
  const t = tr.t.notes;
  const note = view.note;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <NotesHeader view={view} clientName={clientName} />
      {!note ? (
        <Card>
          <p className="text-muted">{t.pending}</p>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {NOTE_SECTIONS.filter((s) => s !== "prescription" || note.points(s).length > 0).map((s) => (
              <Card key={s} className="p-5">
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{t.sections[s]}</h2>
                {note.points(s).length === 0 ? (
                  <p className="text-sm text-muted">{t.empty}</p>
                ) : (
                  <ul className="list-disc space-y-1 ps-5 text-sm">
                    {note.points(s).map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                )}
              </Card>
            ))}
          </div>
          <p className="text-xs text-muted">{t.disclaimer}</p>
        </>
      )}
    </div>
  );
}

/** What the provider sees: four short lists to edit, then approve. */
function NotesEditor({ view, clientName, onChange }: { view: SessionNotesView; clientName: string; onChange: (note: SessionNote) => void }) {
  const tr = useTranslator();
  const t = tr.t.notes;
  const { viewer } = useSessionViewer();
  const confirm = useConfirm();
  const note = view.note;
  const approved = note?.isApproved() ?? false;
  const [sections, setSections] = useState<Sections>(() => sectionsOf(note));
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const shown = NOTE_SECTIONS.filter((s) => s !== "prescription" || view.canPrescribe);
  const setPoint = (s: NoteSection, i: number, value: string) => {
    setSaved(false);
    setSections((all) => ({ ...all, [s]: all[s].map((p, j) => (j === i ? value : p)) }));
  };
  const addPoint = (s: NoteSection) => setSections((all) => ({ ...all, [s]: [...all[s], ""] }));
  const removePoint = (s: NoteSection, i: number) => setSections((all) => ({ ...all, [s]: all[s].filter((_, j) => j !== i) }));

  const run = async (action: "save" | "approve") => {
    if (!viewer || busy) return;
    if (action === "approve") {
      const ok = await confirm({ title: t.approveConfirmTitle, message: t.approveConfirm, confirmLabel: t.approveYes, cancelLabel: t.keepEditing });
      if (!ok) return;
    }
    setBusy(true);
    try {
      const updated = action === "approve" ? await services.notes.approve(view.booking.id, viewer, sections) : await services.notes.saveDraft(view.booking.id, viewer, sections);
      setSections(sectionsOf(updated));
      onChange(updated);
      setSaved(action === "save");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <NotesHeader
        view={view}
        clientName={clientName}
        badge={note && <Badge tone={approved ? "success" : "warning"}>{t.status[note.status]}</Badge>}
      />
      <p className="text-sm text-muted">{t.providerIntro}</p>
      {note?.source === "ai" && !approved && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{t.aiDraft}</p>}

      {shown.map((s) => (
        <Card key={s} className="space-y-3 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">{t.providerSections[s]}</h2>
          {approved ? (
            sections[s].length === 0 ? (
              <p className="text-sm text-muted">{t.empty}</p>
            ) : (
              <ul className="list-disc space-y-1 ps-5 text-sm">
                {sections[s].map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            )
          ) : (
            <>
              {sections[s].map((p, i) => (
                <div key={i} className="flex items-center gap-2">
                  <TextInput
                    value={p}
                    maxLength={SessionNote.MAX_POINT_LENGTH}
                    placeholder={t.pointPlaceholder}
                    onChange={(e) => setPoint(s, i, e.target.value)}
                  />
                  <Button type="button" variant="ghost" size="sm" onClick={() => removePoint(s, i)}>
                    {t.removePoint}
                  </Button>
                </div>
              ))}
              {sections[s].length < SessionNote.MAX_POINTS ? (
                <Button type="button" variant="secondary" size="sm" onClick={() => addPoint(s)}>
                  + {t.addPoint}
                </Button>
              ) : (
                <p className="text-xs text-muted">{tr.format(t.maxPoints, { n: SessionNote.MAX_POINTS })}</p>
              )}
            </>
          )}
        </Card>
      ))}
      {!view.canPrescribe && !approved && <p className="text-xs text-muted">{t.prescriberOnly}</p>}

      {approved ? (
        <p className="text-sm text-brand-700">{tr.format(t.approvedOn, { date: tr.date(note!.approvedAt!) })}</p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => void run("approve")} disabled={busy}>
            {t.approve}
          </Button>
          <Button variant="secondary" onClick={() => void run("save")} disabled={busy}>
            {t.saveDraft}
          </Button>
          {saved && <span className="text-sm text-muted">{t.saved}</span>}
        </div>
      )}
    </div>
  );
}
