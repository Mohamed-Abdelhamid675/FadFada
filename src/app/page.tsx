import Link from "next/link";
import { HeroVisual } from "@/components/home/HeroVisual";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowIcon, CalendarIcon, ChartIcon, ChatIcon, CheckIcon, HeartIcon, LockIcon, ShieldIcon, UserIcon } from "@/components/ui/icons";
import { services as appServices } from "@/core/container";
import { getTranslator } from "@/i18n/server";

export default async function HomePage() {
  const tr = await getTranslator();
  const t = tr.t.home;
  const featured = appServices.therapists.getById("th-nour");

  const offers = [
    { key: "therapy", href: "/therapists?kind=therapist", icon: <HeartIcon />, tint: "bg-brand-50 text-brand-700", ...t.entries.therapy },
    { key: "coaching", href: "/therapists?kind=coach", icon: <ChartIcon />, tint: "bg-sand-100 text-sand-700", ...t.entries.coaching },
    { key: "wellbeing", href: "/signup/patient", icon: <ChatIcon />, tint: "bg-sky-50 text-sky-700", ...t.entries.wellbeing },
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
    <div className="space-y-28">
      {/* Hero */}
      <section className="grid items-center gap-12 pt-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-brand-700 shadow-soft ring-1 ring-black/5">
            <span className="size-2 rounded-full bg-brand-400" />
            {t.eyebrow}
          </p>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.2] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">{t.title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t.subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/therapists" size="lg">
              {t.primaryCta}
              <ArrowIcon />
            </ButtonLink>
            <ButtonLink href="/how-it-works" variant="secondary" size="lg">
              {t.secondaryCta}
            </ButtonLink>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
            {t.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <CheckIcon className="size-3" />
                </span>
                {h}
              </li>
            ))}
          </ul>
        </div>
        {featured && <HeroVisual therapist={featured} tr={tr} />}
      </section>

      {/* Services */}
      <section>
        <SectionTitle title={t.servicesTitle} subtitle={t.servicesSubtitle} />
        <div className="grid gap-5 md:grid-cols-3">
          {offers.map((s) => (
            <Link
              key={s.key}
              href={s.href}
              className="group flex flex-col rounded-3xl bg-white p-8 shadow-soft ring-1 ring-black/5 transition hover:-translate-y-1 hover:ring-brand-200"
            >
              <span className={`flex size-12 items-center justify-center rounded-2xl ${s.tint}`}>{s.icon}</span>
              <h3 className="mt-6 text-xl font-semibold">{s.title}</h3>
              <p className="mt-3 flex-1 leading-relaxed text-muted">{s.desc}</p>
              <span className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                {t.explore}
                <ArrowIcon className="transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="rounded-[2.5rem] bg-white px-6 py-14 shadow-soft ring-1 ring-black/5 sm:px-12">
        <SectionTitle title={t.stepsTitle} subtitle={t.stepsSubtitle} centered />
        <ol className="grid gap-10 md:grid-cols-4 md:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="text-center">
              <div className="relative mx-auto flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                {s.icon}
                <span className="absolute -end-1 -top-1 flex size-6 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                  {tr.number(i + 1)}
                </span>
              </div>
              <h3 className="mt-5 font-semibold">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-60 text-sm leading-relaxed text-muted">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Trust Score */}
      <section className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t.trustTitle}</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">{t.trustBody}</p>
          <Link href="/how-it-works#trust" className="mt-7 inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
            {t.learnMore} <ArrowIcon />
          </Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {t.trustPoints.map((point, i) => (
            <li key={point} className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-black/5">
              <span className="text-3xl font-semibold text-brand-200">{tr.number(i + 1)}</span>
              <p className="mt-3 font-medium leading-snug">{point}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Privacy */}
      <section className="rounded-[2.5rem] bg-sand-100 px-6 py-14 sm:px-12">
        <SectionTitle title={t.privacyTitle} />
        <div className="grid gap-8 md:grid-cols-3">
          {privacy.map((p) => (
            <div key={p.title}>
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-soft">{p.icon}</span>
              <h3 className="mt-5 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final call to action */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-brand-800 px-6 py-16 text-center text-white">
        <div aria-hidden className="absolute -start-16 -top-16 size-64 rounded-full bg-brand-700" />
        <div aria-hidden className="absolute -bottom-20 -end-10 size-72 rounded-full bg-brand-900/60" />
        <div className="relative">
          <h2 className="text-3xl font-semibold sm:text-4xl">{t.ctaTitle}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-brand-100">{t.ctaBody}</p>
          <ButtonLink href="/signup" variant="light" size="lg" className="mt-9">
            {tr.t.nav.getStarted}
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}

function SectionTitle({ title, subtitle, centered = false }: { title: string; subtitle?: string; centered?: boolean }) {
  return (
    <div className={centered ? "mx-auto mb-12 max-w-2xl text-center" : "mb-10 max-w-2xl"}>
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 text-lg text-muted">{subtitle}</p>}
    </div>
  );
}
