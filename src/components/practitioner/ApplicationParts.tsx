"use client";

import type { ApplicationStatus, CheckResult, PractitionerApplication } from "@/core/models/PractitionerApplication";
import type { VerificationCheckId } from "@/core/policies/PractitionerPolicy";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { Badge } from "../ui/Badge";
import { CheckIcon, CloseIcon } from "../ui/icons";

const STATUS_TONE: Record<ApplicationStatus, "warning" | "brand" | "success" | "danger"> = {
  underReview: "brand",
  needsInfo: "warning",
  approved: "success",
  rejected: "danger",
};

/** "Under review", "Approved", ... as a coloured pill. */
export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const t = useTranslator().t.practitionerDashboard;
  return <Badge tone={STATUS_TONE[status]}>{t.status[status]}</Badge>;
}

const RESULT_STYLE: Record<CheckResult, string> = {
  pending: "bg-sand-100 text-muted",
  passed: "bg-brand-700 text-white",
  failed: "bg-red-600 text-white",
};

/** The list of verification checks with their results. `actions` lets the review page add buttons to each row. */
export function VerificationChecklist({
  application,
  actions,
}: {
  application: PractitionerApplication;
  actions?: (check: VerificationCheckId, result: CheckResult) => React.ReactNode;
}) {
  const tr = useTranslator();
  const checks = application.checks();

  return (
    <div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-sand-100">
        <div className="h-2 rounded-full bg-brand-500 transition-all" style={{ width: `${(application.passedChecks() / checks.length) * 100}%` }} />
      </div>
      <p className="mb-4 text-sm text-muted">
        {tr.format(tr.t.practitionerDashboard.progress, { done: application.passedChecks(), total: checks.length })}
      </p>
      <ol className="space-y-3">
        {checks.map(({ id, result }) => (
          <li key={id} className="flex flex-wrap items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/5">
            <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", RESULT_STYLE[result])}>
              {result === "passed" ? <CheckIcon className="size-4" /> : result === "failed" ? <CloseIcon className="size-4" /> : <span className="size-1.5 rounded-full bg-current" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{tr.t.checks[id].title}</p>
              <p className="text-sm text-muted">{tr.t.checks[id].desc}</p>
            </div>
            {actions ? actions(id, result) : <span className="text-sm text-muted">{tr.t.practitionerDashboard.checkResult[result]}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Label / value rows. */
export function DetailList({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted">{label}</dt>
          <dd className="font-medium break-words">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
