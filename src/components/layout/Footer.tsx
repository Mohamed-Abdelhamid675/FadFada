import Link from "next/link";
import { FOOTER_NAV } from "@/config/navigation";
import type { Translator } from "@/i18n/Translator";
import { Logo } from "./Logo";

export function Footer({ translator: tr }: { translator: Translator }) {
  const t = tr.t.footer;

  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="space-y-3 md:col-span-1">
          <Logo tr={tr} />
          <p className="text-sm leading-relaxed text-slate-600">{t.tagline}</p>
        </div>

        {FOOTER_NAV.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-semibold text-slate-900">{t[column.title]}</h3>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-slate-600 hover:text-brand-700">
                    {tr.t.nav[link.label]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="rounded-xl bg-red-50 p-4 ring-1 ring-red-100">
          <h3 className="text-sm font-semibold text-red-900">{t.support}</h3>
          <p className="mt-2 text-sm text-red-900/80">{t.supportText}</p>
          <Link href="/crisis" className="mt-3 inline-block text-sm font-semibold text-red-700 hover:underline">
            {t.crisis}
          </Link>
        </div>
      </div>

      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500">
          <p>{tr.format(t.rights, { year: String(new Date().getFullYear()) })}</p>
          <p>{t.demo}</p>
        </div>
      </div>
    </footer>
  );
}
