import Link from "next/link";
import type { Therapist } from "@/core/models/Therapist";
import type { MatchReason } from "@/core/services/MatchingService";
import type { Translator } from "@/i18n/Translator";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { TherapistAvatar } from "./TherapistAvatar";
import { TrustBadge } from "./TrustBadge";

export function TherapistCard({ therapist: th, reasons = [], tr }: { therapist: Therapist; reasons?: MatchReason[]; tr: Translator }) {
  const t = tr.t.therapists;

  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex items-start gap-4">
        <TherapistAvatar therapist={th} tr={tr} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-slate-900">{th.displayName(tr.locale)}</h3>
          <p className="text-sm text-slate-600">{tr.pick(th.title)}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone="success">✓ {t.verified}</Badge>
            <Badge tone={th.kind === "coach" ? "warning" : "brand"}>{tr.t.kinds[th.kind]}</Badge>
            <TrustBadge score={th.trustScore} tr={tr} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {th.specialties.map((s) => (
          <Badge key={s}>{tr.t.specialties[s]}</Badge>
        ))}
      </div>

      {reasons.length > 0 && (
        <ul className="space-y-1 text-sm text-brand-700">
          {reasons.map((r) => (
            <li key={r}>• {t.reasons[r]}</li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="text-sm">
          <p className="font-semibold">{tr.format(t.perSession, { price: tr.price(th.priceEGP) })}</p>
          <p className="text-slate-500">
            {tr.format(t.minutes, { n: th.sessionMinutes })} · {tr.format(t.years, { n: th.yearsExperience })}
          </p>
        </div>
        <Link href={`/therapists/${th.id}`} className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          {t.viewProfile}
        </Link>
      </div>
    </Card>
  );
}
