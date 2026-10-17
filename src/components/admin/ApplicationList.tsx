"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { services } from "@/core/container";
import type { PractitionerApplication } from "@/core/models/PractitionerApplication";
import { useTranslator } from "@/i18n/LocaleProvider";
import { ApplicationStatusBadge } from "../practitioner/ApplicationParts";
import { Card } from "../ui/Card";
import { PageHeader } from "../ui/PageHeader";

/** The verification team's list of all practitioner applications. */
export function ApplicationList() {
  const tr = useTranslator();
  const t = tr.t.adminReview;
  const [applications, setApplications] = useState<PractitionerApplication[] | null>(null);

  useEffect(() => {
    void services.review.list().then(setApplications);
  }, []);
  if (!applications) return null;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={t.title} intro={t.intro} />
      <p className="-mt-6 mb-8 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{t.demoNote}</p>

      {applications.length === 0 ? (
        <Card className="text-center text-muted">{t.empty}</Card>
      ) : (
        <ul className="space-y-3">
          {applications.map((a) => (
            <li key={a.id}>
              <Card className="flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{tr.locale === "ar" ? a.profile.fullNameAr : a.profile.fullNameEn}</p>
                  <p className="text-sm text-muted">
                    {tr.t.practitionerTypes[a.type]} · {tr.format(t.submitted, { date: tr.shortDate(a.submittedAt) })}
                  </p>
                </div>
                <span className="text-sm text-muted">
                  {tr.format(tr.t.practitionerDashboard.progress, { done: a.passedChecks(), total: a.checks().length })}
                </span>
                <ApplicationStatusBadge status={a.status} />
                <Link
                  href={`/admin/applications/${a.id}`}
                  className="rounded-full bg-brand-700 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-800"
                >
                  {t.open}
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
