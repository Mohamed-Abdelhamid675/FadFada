import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import type { Translator } from "@/i18n/Translator";
import { cn } from "@/lib/utils/cn";

/** The logo mark: the Arabic letter ف (for فضفضة) in a soft rounded square. */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  const tile = inverted ? "fill-brand-200" : "fill-brand-700";
  const letter = inverted ? "fill-brand-800" : "fill-white";
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden>
      <rect width="40" height="40" rx="11" className={tile} />
      <text x="20" y="27" textAnchor="middle" fontSize="24" fontWeight="700" className={letter}>
        ف
      </text>
    </svg>
  );
}

/** The logo mark and app name, linking to the home page. */
export function Logo({ tr, inverted = false }: { tr: Translator; inverted?: boolean }) {
  const name = tr.pick(APP_CONFIG.name);
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={name}>
      <LogoMark inverted={inverted} />
      <span className={cn("text-xl font-bold tracking-tight", inverted ? "text-white" : "text-ink")}>{name}</span>
    </Link>
  );
}
