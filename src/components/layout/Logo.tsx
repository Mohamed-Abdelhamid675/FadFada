import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import type { Translator } from "@/i18n/Translator";
import { cn } from "@/lib/utils/cn";

/** The logo mark: a soft speech bubble ("fadfada" = opening up) with a leaf inside. */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  const bubble = inverted ? "fill-brand-200" : "fill-brand-700";
  const leaf = inverted ? "fill-brand-700" : "fill-brand-200";
  const vein = inverted ? "stroke-brand-200" : "stroke-brand-700";
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden>
      <path d="M20 4C10.6 4 4 10.3 4 18.4c0 4.4 2 8.2 5.3 10.8L8 36l7.4-3.6c1.5.4 3 .6 4.6.6 9.4 0 16-6.3 16-14.6S29.4 4 20 4z" className={bubble} />
      <path d="M14 21c0-5 4-8.5 12-9-.4 7.6-4 11.5-9 11.5-1.1 0-2-.3-3-.8" className={leaf} />
      <path d="M13.5 24.5c2-3.2 4.8-5.6 8.5-7.2" className={vein} strokeWidth={1.6} strokeLinecap="round" fill="none" />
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
