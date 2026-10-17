import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  ArrowIcon,
  CalendarIcon,
  ChartIcon,
  ChatIcon,
  CheckIcon,
  HeartIcon,
  LockIcon,
  ShieldIcon,
  UserIcon,
} from "@/components/ui/icons";
import { getTranslator } from "@/i18n/server";

export default async function HomePage() {
  const tr = await getTranslator();
  const t = tr.t.home;

  const services = [
    { key: "therapy", href: "/therapists?kind=therapist", icon: <HeartIcon />, ...t.entries.therapy },
    { key: "coaching", href: "/therapists?kind=coach", icon: <ChartIcon />, ...t.entries.coaching },
    { key: "wellbeing", href: "/signup", icon: <ChatIcon />, ...t.entries.wellbeing },
  ];
  const steps = [
    { icon: <ChatIcon />, ...t.steps.assess },
    { icon: <UserIcon />, ...t.steps.match },
    { icon: <CalendarIcon />, ...t.steps.book },
    { icon: <ChartIcon />, ...t.steps.track },
  ];
  const privacy = [
    { icon: <UserIcon />, ...t.privacy.anonymous },
    { icon: <LockIcon />, ...t.privacy.audio },
    { icon: <ShieldIcon />, ...t.privacy.discreet },
  ];

  return (
    <div className="space-y-24">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 to-brand-500 px-6 py-16 text-white sm:px-14 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-100">{t.eyebrow}</p>
          <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">{t.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-brand-50">{t.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/therapists" variant="light">
              {t.primaryCta}
            </ButtonLink>
            <ButtonLink href="/how-it-works" variant="outlineLight">
              {t.secondaryCta}
            </ButtonLink>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-brand-50">
            {t.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2">
                <CheckIcon className="size-4" />
                {h}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Services */}
      <section>
        <SectionTitle title={t.servicesTitle} subtitle={t.servicesSubtitle} />
        <div className="grid gap-5 md:grid-cols-3">
          {services.map((s) => (
            <Link key={s.key} href={s.href} className="group">
              <Card className="flex h-full flex-col p-7 transition group-hover:-translate-y-0.5 group-hover:shadow-md">
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">{s.icon}</span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-slate-600">{s.desc}</p>
                <span className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                  {t.explore} <ArrowIcon />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section>
        <SectionTitle title={t.stepsTitle} subtitle={t.stepsSubtitle} />
        <ol className="grid gap-5 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl bg-white p-6 ring-1 ring-slate-200">
              <div className="flex items-center justify-between text-brand-700">
                {s.icon}
                <span className="text-3xl font-bold text-brand-100">{tr.number(i + 1)}</span>
              </div>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Trust Score */}
      <section className="grid items-center gap-10 rounded-3xl bg-white p-8 ring-1 ring-slate-200 md:grid-cols-2 md:p-12">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t.trustTitle}</h2>
          <p className="mt-4 leading-relaxed text-slate-600">{t.trustBody}</p>
          <Link href="/how-it-works#trust" className="mt-6 inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
            {t.learnMore} <ArrowIcon />
          </Link>
        </div>
        <ul className="space-y-3">
          {t.trustPoints.map((point) => (
            <li key={point} className="flex items-center gap-3 rounded-xl bg-brand-50 px-4 py-3.5 text-brand-900">
              <CheckIcon className="size-5 shrink-0 text-brand-600" />
              {point}
            </li>
          ))}
        </ul>
      </section>

      {/* Privacy */}
      <section>
        <SectionTitle title={t.privacyTitle} />
        <div className="grid gap-5 md:grid-cols-3">
          {privacy.map((p) => (
            <div key={p.title} className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">{p.icon}</span>
              <div>
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final call to action */}
      <section className="rounded-3xl bg-slate-900 px-6 py-14 text-center text-white">
        <h2 className="text-3xl font-bold">{t.ctaTitle}</h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-300">{t.ctaBody}</p>
        <ButtonLink href="/signup" className="mt-8">
          {tr.t.nav.getStarted}
        </ButtonLink>
      </section>
    </div>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
      {subtitle && <p className="mt-2 text-lg text-slate-600">{subtitle}</p>}
    </div>
  );
}
