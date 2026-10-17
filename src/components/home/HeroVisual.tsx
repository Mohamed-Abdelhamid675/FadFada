import type { Therapist } from "@/core/models/Therapist";
import type { Translator } from "@/i18n/Translator";
import { CalendarIcon, CheckIcon } from "../ui/icons";
import { TherapistAvatar } from "../therapists/TherapistAvatar";

/**
 * The picture beside the home page headline: soft background shapes with a
 * preview of a real therapist card, so visitors see what the product looks like.
 */
export function HeroVisual({ therapist: th, tr }: { therapist: Therapist; tr: Translator }) {
  const t = tr.t;
  const score = th.trustScore;

  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden>
      <div className="absolute -end-6 -top-8 size-56 rounded-full bg-brand-100" />
      <div className="absolute -bottom-10 -start-8 size-44 rounded-[3rem] bg-sand-200" />

      <div className="relative rounded-[2rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(31_42_44/0.35)] ring-1 ring-black/5">
        <div className="flex items-center gap-4">
          <TherapistAvatar therapist={th} tr={tr} large />
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{th.displayName(tr.locale)}</p>
            <p className="truncate text-sm text-muted">{tr.pick(th.title)}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <CheckIcon className="size-3.5" /> {t.therapists.verified}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-sand-50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{t.profile.trustTitle}</span>
            <span className="rounded-full bg-brand-700 px-3 py-0.5 text-xs font-semibold text-white">{t.trust.bands[score.band]}</span>
          </div>
          <div className="mt-4 space-y-2.5">
            {score.breakdown().map((part) => (
              <div key={part.key} className="flex items-center gap-3 text-xs">
                <span className="w-28 shrink-0 text-muted">{t.profile.parts[part.key]}</span>
                <span className="h-1.5 flex-1 rounded-full bg-white">
                  <span className="block h-1.5 rounded-full bg-brand-400" style={{ width: `${part.value}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm font-semibold">{tr.format(t.therapists.perSession, { price: tr.price(th.priceEGP) })}</span>
          <span className="rounded-full bg-brand-700 px-4 py-2 text-xs font-semibold text-white">{t.booking.title}</span>
        </div>
      </div>

      <div className="absolute -bottom-9 start-8 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-soft ring-1 ring-black/5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <CalendarIcon className="size-4" />
        </span>
        <span className="text-xs">
          <span className="block font-semibold">{t.bookings.status.confirmed}</span>
          <span className="text-muted">{t.booking.modeOptions.video}</span>
        </span>
      </div>
    </div>
  );
}
