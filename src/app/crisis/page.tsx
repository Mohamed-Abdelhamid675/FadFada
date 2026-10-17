import { ButtonLink } from "@/components/ui/Button";
import { HeartIcon, PhoneIcon } from "@/components/ui/icons";
import { EGYPT_CRISIS_LINES } from "@/config/crisis";
import { getTranslator } from "@/i18n/server";

/** Shown instead of a booking page when the safety screen raises a concern. */
export default async function CrisisPage() {
  const tr = await getTranslator();
  const t = tr.t.crisis;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <HeartIcon className="size-7" />
        </span>
        <p className="mt-5 text-sm font-semibold text-brand-600">{t.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted">{t.body}</p>
      </div>

      <ul className="mt-10 space-y-3">
        {EGYPT_CRISIS_LINES.map((line) => (
          <li key={line.id} className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-black/5 sm:p-6">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{t.lines[line.id].name}</p>
              <p className="text-sm text-muted">{t.lines[line.id].note}</p>
              <p className="mt-2 text-2xl font-semibold tracking-wide text-ink">
                {/* Numbers always read left to right, but sit on the same side as the text. */}
                <span dir="ltr">{line.display}</span>
              </p>
            </div>
            <a
              href={`tel:${line.phone}`}
              className="flex shrink-0 items-center gap-2 rounded-full bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800"
            >
              <PhoneIcon className="size-4" />
              {t.call}
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-3xl bg-red-50 p-6 ring-1 ring-red-100">
        <p className="font-semibold text-red-800">{t.dangerTitle}</p>
        <p className="mt-1 text-red-900/80">{t.danger}</p>
      </div>

      <div className="mt-12 text-center">
        <p className="mb-4 text-muted">{t.later}</p>
        <ButtonLink href="/therapists" variant="secondary">
          {t.browse}
        </ButtonLink>
      </div>
    </div>
  );
}
