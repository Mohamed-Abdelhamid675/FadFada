import { TrustScore } from "@/core/models/TrustScore";
import type { Translator } from "@/i18n/Translator";
import { Card } from "../ui/Card";
import { TrustBadge } from "./TrustBadge";

/** The Trust Score with its breakdown, so patients can see what it is made of. */
export function TrustPanel({ score, tr }: { score: TrustScore; tr: Translator }) {
  const t = tr.t.profile;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{t.trustTitle}</h2>
        <TrustBadge score={score} tr={tr} />
      </div>

      {score.isPublic ? (
        <ul className="mt-4 space-y-3">
          {score.breakdown().map((part) => (
            <li key={part.key}>
              <div className="flex justify-between text-sm">
                <span>{t.parts[part.key]}</span>
                <span className="text-slate-500">{tr.format(t.weight, { n: part.weight * 100 })}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full bg-brand-500" style={{ width: `${part.value}%` }} />
              </div>
            </li>
          ))}
          <li className="text-sm text-slate-600">{tr.format(t.reviews, { n: score.reviewCount })}</li>
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-600">{tr.format(t.trustNew, { n: TrustScore.MIN_PATIENTS })}</p>
      )}

      <p className="mt-4 text-xs text-slate-500">{t.trustExplain}</p>
    </Card>
  );
}
