"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ACCOUNT_NAV } from "@/config/navigation";
import type { Patient } from "@/core/models/Patient";
import { useTranslator } from "@/i18n/LocaleProvider";
import { ChevronDownIcon } from "../ui/icons";

/** The signed-in user's dropdown: their name, account links and sign out. */
export function AccountMenu({ patient, onSignOut }: { patient: Patient; onSignOut: () => void }) {
  const tr = useTranslator();
  const t = tr.t.nav;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close when clicking outside the menu or pressing Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full py-1 pe-2 ps-1 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700">{patient.initial}</span>
        <span className="max-w-32 truncate">{patient.displayName()}</span>
        <ChevronDownIcon className="size-4 text-slate-400" />
      </button>

      {open && (
        <div role="menu" className="absolute end-0 z-50 mt-2 w-60 overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-slate-200">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-xs text-slate-500">{t.signedInAs}</p>
            <p className="truncate text-sm font-medium text-slate-900">{patient.email}</p>
          </div>
          <div className="py-1">
            {ACCOUNT_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                {t[link.label]}
              </Link>
            ))}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => (setOpen(false), onSignOut())}
            className="block w-full border-t border-slate-100 px-4 py-2.5 text-start text-sm text-red-700 hover:bg-red-50"
          >
            {t.signOut}
          </button>
        </div>
      )}
    </div>
  );
}
