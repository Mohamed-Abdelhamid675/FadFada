import Link from "next/link";
import { FOOTER_NAV } from "@/config/navigation";
import type { Translator } from "@/i18n/Translator";
import { Logo } from "./Logo";

export function Footer({ translator: tr }: { translator: Translator }) {
  const t = tr.t.footer;

  return (
    <footer className="mt-28 bg-brand-900 text-brand-100">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div className="space-y-4">
          <Logo tr={tr} inverted />
          <p className="max-w-xs text-sm leading-relaxed text-brand-200">{t.tagline}</p>
        </div>

        {FOOTER_NAV.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-semibold text-white">{t[column.title]}</h3>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-brand-200 transition-colors hover:text-white">
                    {tr.t.nav[link.label]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
          <h3 className="text-sm font-semibold text-white">{t.support}</h3>
          <p className="mt-2 text-sm leading-relaxed text-brand-200">{t.supportText}</p>
          <Link href="/crisis" className="mt-4 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
            {t.crisis}
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-6 text-xs text-brand-300 sm:px-6">
          <p>{tr.format(t.rights, { year: String(new Date().getFullYear()) })}</p>
          <p>{t.demo}</p>
        </div>
      </div>
    </footer>
  );
}
