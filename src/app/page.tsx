import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getTranslator } from "@/i18n/server";

export default async function HomePage() {
  const tr = await getTranslator();
  const t = tr.t.home;
  const entries = [
    { key: "therapy", href: "/therapists?kind=therapist", ...t.entries.therapy },
    { key: "coaching", href: "/therapists?kind=coach", ...t.entries.coaching },
    { key: "wellbeing", href: "/signup", ...t.entries.wellbeing },
  ];

  return (
    <div className="space-y-16">
      <section className="rounded-3xl bg-gradient-to-br from-brand-50 to-white px-6 py-14 text-center ring-1 ring-brand-100 sm:px-12">
        <h1 className="mx-auto max-w-3xl text-3xl font-bold leading-snug text-slate-900 sm:text-4xl">{t.title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">{t.subtitle}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/signup">{t.start}</ButtonLink>
          <ButtonLink href="/therapists" variant="secondary">
            {t.browse}
          </ButtonLink>
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold">{t.entryTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {entries.map((e) => (
            <Link key={e.key} href={e.href} className="group">
              <Card className="h-full transition group-hover:ring-brand-300">
                <h3 className="text-lg font-semibold text-brand-700">{e.title}</h3>
                <p className="mt-2 text-slate-600">{e.desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold">{t.whyTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {Object.values(t.why).map((w) => (
            <div key={w.title} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
              <h3 className="font-semibold">{w.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
