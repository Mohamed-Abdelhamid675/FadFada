import Link from "next/link";
import type { Translator } from "@/i18n/Translator";

export function Footer({ translator }: { translator: Translator }) {
  const t = translator.t.footer;
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500">
        <p>{t.demo}</p>
        <Link href="/crisis" className="font-semibold text-red-700 hover:underline">
          {t.crisis}
        </Link>
      </div>
    </footer>
  );
}
