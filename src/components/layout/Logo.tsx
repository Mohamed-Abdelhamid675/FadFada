import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import type { Translator } from "@/i18n/Translator";

/** The app's logo mark and name, linking to the home page. */
export function Logo({ tr }: { tr: Translator }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={tr.pick(APP_CONFIG.name)}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
          <path d="M4 12a8 8 0 0114.9-4M20 12a8 8 0 01-14.9 4" />
          <path d="M9 12h6" />
        </svg>
      </span>
      <span className="text-xl font-bold tracking-tight text-slate-900">{tr.pick(APP_CONFIG.name)}</span>
    </Link>
  );
}
