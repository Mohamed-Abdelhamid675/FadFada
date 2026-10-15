import { ButtonLink } from "@/components/ui/Button";
import { EGYPT_CRISIS_LINES } from "@/config/crisis";
import { getTranslator } from "@/i18n/server";

/** Shown instead of a booking page when the safety screen raises a concern. */
export default async function CrisisPage() {
  const tr = await getTranslator();
  const t = tr.t.crisis;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-3xl bg-red-50 p-8 ring-1 ring-red-200">
        <h1 className="text-2xl font-bold text-red-900">{t.title}</h1>
        <p className="mt-3 text-lg text-red-900/80">{t.body}</p>

        <ul className="mt-6 space-y-3">
          {EGYPT_CRISIS_LINES.map((line) => (
            <li key={line.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-red-100">
              <div>
                <p className="font-semibold">{t.lines[line.id]}</p>
                <p className="text-xl font-bold tracking-wide" dir="ltr">
                  {line.phone}
                </p>
              </div>
              <a href={`tel:${line.phone}`} className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800">
                {t.call}
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-6 font-medium text-red-900">{t.danger}</p>
      </div>

      <div className="text-center">
        <p className="mb-3 text-slate-600">{t.later}</p>
        <ButtonLink href="/therapists" variant="secondary">
          {t.browse}
        </ButtonLink>
      </div>
    </div>
  );
}
