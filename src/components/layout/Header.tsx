"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { APP_CONFIG } from "@/config/app";
import { services } from "@/core/container";
import { useCurrentPatient } from "@/hooks/useCurrentPatient";
import { useLocale } from "@/i18n/LocaleProvider";
import { ButtonLink } from "../ui/Button";

export function Header() {
  const { translator: tr, setLocale } = useLocale();
  const { patient, ready } = useCurrentPatient();
  const router = useRouter();
  const t = tr.t.nav;

  const signOut = () => {
    services.auth.signOut();
    router.push("/");
  };

  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <Link href="/" className="text-xl font-bold text-brand-700">
          {tr.pick(APP_CONFIG.name)}
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
          <Link href="/therapists" className="hover:text-brand-700">
            {t.therapists}
          </Link>
          {patient && (
            <>
              <Link href="/bookings" className="hover:text-brand-700">
                {t.myBookings}
              </Link>
              <Link href="/intake" className="hover:text-brand-700">
                {t.intake}
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => setLocale(tr.otherLocale)}
            className="rounded-lg px-2 py-1 font-medium text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            lang={tr.otherLocale}
          >
            {t.switchLanguage}
          </button>
          {ready &&
            (patient ? (
              <>
                <span className="text-slate-600">{tr.format(t.hello, { name: patient.displayName() })}</span>
                <button type="button" onClick={signOut} className="text-slate-500 hover:text-slate-800">
                  {t.signOut}
                </button>
              </>
            ) : (
              <ButtonLink href="/signup" className="px-4 py-2">
                {t.signUp}
              </ButtonLink>
            ))}
        </div>
      </div>
    </header>
  );
}
