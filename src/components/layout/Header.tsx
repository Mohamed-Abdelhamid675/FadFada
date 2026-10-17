"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ACCOUNT_NAV, MAIN_NAV, isActivePath } from "@/config/navigation";
import { services } from "@/core/container";
import { useCurrentPatient } from "@/hooks/useCurrentPatient";
import { useLocale } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { ButtonLink } from "../ui/Button";
import { CloseIcon, GlobeIcon, MenuIcon } from "../ui/icons";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";

export function Header() {
  const { translator: tr, setLocale } = useLocale();
  const t = tr.t.nav;
  const pathname = usePathname();
  const router = useRouter();
  const { patient, ready } = useCurrentPatient();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the mobile menu whenever the page changes.
  useEffect(() => setMobileOpen(false), [pathname]);

  const signOut = () => {
    services.auth.signOut();
    router.push("/");
  };

  const languageButton = (
    <button
      type="button"
      onClick={() => setLocale(tr.otherLocale)}
      lang={tr.otherLocale}
      className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    >
      <GlobeIcon className="size-4" />
      {t.switchLanguage}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Logo tr={tr} />

        {/* Desktop navigation */}
        <nav className="hidden flex-1 items-center gap-1 lg:flex" aria-label="Main">
          {MAIN_NAV.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                {t[link.label]}
              </Link>
            );
          })}
        </nav>

        <div className="ms-auto hidden items-center gap-2 lg:flex">
          {languageButton}
          {ready &&
            (patient ? (
              <AccountMenu patient={patient} onSignOut={signOut} />
            ) : (
              <>
                <Link href="/signin" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  {t.signIn}
                </Link>
                <ButtonLink href="/signup" className="px-4 py-2">
                  {t.getStarted}
                </ButtonLink>
              </>
            ))}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? t.closeMenu : t.openMenu}
          className="ms-auto rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4" aria-label="Main">
            {[...MAIN_NAV, ...(patient ? ACCOUNT_NAV : [])].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-base font-medium",
                  isActivePath(pathname, link.href) ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:bg-slate-50",
                )}
              >
                {t[link.label]}
              </Link>
            ))}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              {languageButton}
              {ready &&
                (patient ? (
                  <button type="button" onClick={signOut} className="ms-auto rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
                    {t.signOut}
                  </button>
                ) : (
                  <div className="ms-auto flex gap-2">
                    <ButtonLink href="/signin" variant="secondary" className="px-4 py-2">
                      {t.signIn}
                    </ButtonLink>
                    <ButtonLink href="/signup" className="px-4 py-2">
                      {t.getStarted}
                    </ButtonLink>
                  </div>
                ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
