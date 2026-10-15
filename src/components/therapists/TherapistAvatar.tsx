import type { Therapist } from "@/core/models/Therapist";
import type { Translator } from "@/i18n/Translator";
import { cn } from "@/lib/utils/cn";

/** A circle with the therapist's initial, until real photos are added. */
export function TherapistAvatar({ therapist, tr, large = false }: { therapist: Therapist; tr: Translator; large?: boolean }) {
  const name = therapist.displayName(tr.locale).replace(/^(د\.|Dr\.)\s*/, "");
  return (
    <div
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700",
        large ? "size-20 text-3xl" : "size-14 text-xl",
      )}
    >
      {name.charAt(0)}
    </div>
  );
}
