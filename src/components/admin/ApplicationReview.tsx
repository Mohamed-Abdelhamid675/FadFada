"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { services } from "@/core/container";
import type { PractitionerAccount } from "@/core/models/PractitionerAccount";
import { PractitionerApplication, type CheckResult, type DocumentMeta } from "@/core/models/PractitionerApplication";
import type { VerificationCheckId } from "@/core/policies/PractitionerPolicy";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { ApplicationStatusBadge, DetailList, VerificationChecklist } from "../practitioner/ApplicationParts";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { inputClass } from "../ui/form";

/** One application, as the verification team sees it: all details, each check, and the decision. */
export function ApplicationReview({ id }: { id: string }) {
  const tr = useTranslator();
  const t = tr.t.adminReview;
  const ob = tr.t.onboarding;
  const [application, setApplication] = useState<PractitionerApplication | null | undefined>(undefined);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState(false);
  const [account, setAccount] = useState<PractitionerAccount | null>(null);

  useEffect(() => {
    void (async () => {
      setApplication((await services.review.get(id)) ?? null);
      setAccount((await services.review.accountFor(id)) ?? null);
    })();
  }, [id]);
  if (application === undefined) return null;
  if (application === null) return <Card className="text-center">{t.empty}</Card>;

  const p = application.profile;
  const nid = application.nationalId;
  const sep = tr.locale === "ar" ? "، " : ", ";

  const setCheck = (check: VerificationCheckId, result: CheckResult) => void services.review.setCheck(id, check, result).then(setApplication);
  // Opens an uploaded scan in a new tab (only when files are kept, i.e. with Supabase).
  const openDocument = async (meta: DocumentMeta) => {
    const url = await services.review.documentLink(meta);
    if (url) window.open(url, "_blank", "noopener");
  };
  const decideWithNote = (action: "requestInfo" | "reject") => {
    if (!note.trim()) return setNoteError(true);
    setNoteError(false);
    void services.review[action](id, note.trim()).then(setApplication);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/admin/applications" className="text-sm text-brand-700 hover:underline">
        {t.back}
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">{tr.locale === "ar" ? p.fullNameAr : p.fullNameEn}</h1>
        <ApplicationStatusBadge status={application.status} />
      </div>
      <p className="-mt-3 text-muted">
        {tr.t.practitionerTypes[application.type]} · {tr.format(t.submitted, { date: tr.fullDate(application.submittedAt) })}
      </p>

      {application.identityWarnings().map((w) => (
        <p key={w} className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-100">
          {tr.format(t.warnings[w], { n: PractitionerApplication.MIN_AGE })}
        </p>
      ))}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t.idTitle}</h2>
          <DetailList
            rows={[
              [ob.credentials.nationalId, <span key="id" dir="ltr">{application.nationalIdNumber}</span>],
              [t.born, nid ? tr.fullDate(nid.birthDate) : ""],
              [t.age, nid ? tr.number(nid.ageOn()) : ""],
              [t.governorate, nid ? tr.pick(nid.governorate) : ""],
              [t.idGender, nid ? tr.t.genders[nid.gender] : ""],
              [ob.account.gender, tr.t.genders[p.gender]],
            ]}
          />
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t.credentialsTitle}</h2>
          <DetailList
            rows={application.policy.requiredFields().map((f): [string, string] => [ob.credentials.fields[f].label, application.credentials[f] ?? ""])}
          />
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t.contact}</h2>
          <DetailList
            rows={[
              [ob.account.fullNameAr, p.fullNameAr],
              [ob.account.fullNameEn, p.fullNameEn],
              [ob.account.email, account?.email ?? ""],
              [ob.account.phone, <span key="phone" dir="ltr">{p.phone}</span>],
            ]}
          />
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t.profileTitle}</h2>
          <DetailList
            rows={[
              [ob.profile.yearsExperience, tr.number(p.yearsExperience)],
              [ob.profile.languages, p.languages.map((l) => tr.t.languageNames[l]).join(sep)],
              [ob.profile.specialties, p.specialties.map((s) => tr.t.specialties[s]).join(sep)],
            ]}
          />
          <p className="mt-4 rounded-2xl bg-sand-50 p-4 text-sm leading-relaxed">{p.bio}</p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 text-lg font-semibold">{t.documentsTitle}</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {application.policy.requiredDocuments().map((doc) => {
            const file = application.documents[doc];
            return (
              <li key={doc} className="rounded-2xl bg-sand-50 px-4 py-3 text-sm">
                <p className="font-medium">{ob.documents.types[doc]}</p>
                <p className="truncate text-xs text-muted" dir="ltr" style={{ textAlign: "start" }}>
                  {file ? `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB` : "—"}
                </p>
                {file?.path && (
                  <button type="button" onClick={() => void openDocument(file)} className="mt-1 text-xs font-semibold text-brand-700 hover:underline">
                    {t.viewDocument}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t.checksTitle}</h2>
          {/* Preview only: lets testers approve in one click. */}
          {application.isOpen() && (
            <button
              type="button"
              onClick={() => void services.review.verifyAllChecks(id).then(setApplication)}
              className="rounded-full border border-dashed border-brand-300 px-4 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50"
            >
              {tr.t.demo.verifyAll}
            </button>
          )}
        </div>
        <VerificationChecklist
          application={application}
          actions={(check, result) =>
            application.isOpen() ? (
              <div className="flex gap-2">
                <ResultButton active={result === "passed"} tone="pass" onClick={() => setCheck(check, "passed")}>
                  {t.markPassed}
                </ResultButton>
                <ResultButton active={result === "failed"} tone="fail" onClick={() => setCheck(check, "failed")}>
                  {t.markFailed}
                </ResultButton>
              </div>
            ) : (
              <span className="text-sm text-muted">{tr.t.practitionerDashboard.checkResult[result]}</span>
            )
          }
        />
      </Card>

      {application.isOpen() && (
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t.decisionTitle}</h2>
          <textarea
            className={`${inputClass} min-h-24`}
            placeholder={t.notePlaceholder}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          {noteError && <p className="mt-2 text-sm text-red-700">{t.noteRequired}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={() => void services.review.approve(id).then(setApplication)} disabled={!application.canBeApproved()}>
              {t.approve}
            </Button>
            <Button variant="secondary" onClick={() => decideWithNote("requestInfo")}>
              {t.requestInfo}
            </Button>
            <Button variant="danger" onClick={() => decideWithNote("reject")}>
              {t.reject}
            </Button>
          </div>
          {!application.canBeApproved() && <p className="mt-3 text-sm text-muted">{t.approveHint}</p>}
        </Card>
      )}
    </div>
  );
}

function ResultButton({ active, tone, onClick, children }: { active: boolean; tone: "pass" | "fail"; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition-colors",
        active && tone === "pass" && "bg-brand-700 text-white ring-brand-700",
        active && tone === "fail" && "bg-red-600 text-white ring-red-600",
        !active && "bg-white text-ink ring-black/10 hover:bg-sand-100",
      )}
    >
      {children}
    </button>
  );
}
