import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { ChartIcon, HeartIcon, ShieldIcon } from "@/components/ui/icons";
import { getTranslator } from "@/i18n/server";

export default async function HowItWorksPage() {
  const tr = await getTranslator();
  const t = tr.t.howItWorks;
  const steps = Object.values(tr.t.home.steps);

  return (
    <div className="space-y-12">
      <PageHeader title={t.title} intro={t.intro} />

      <ol className="grid gap-4 md:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step.title}>
            <Card className="h-full">
              <span className="flex size-9 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                {tr.number(i + 1)}
              </span>
              <h2 className="mt-4 font-semibold">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
            </Card>
          </li>
        ))}
      </ol>

      <div className="grid gap-6 md:grid-cols-2">
        <Section icon={<ShieldIcon />} title={t.safetyTitle} body={t.safetyBody} />
        <Section icon={<HeartIcon />} title={t.matchingTitle} body={t.matchingBody} />
      </div>

      <Card id="trust" className="p-8">
        <div className="flex items-center gap-3 text-brand-700">
          <ChartIcon />
          <h2 className="text-xl font-bold text-slate-900">{t.trustTitle}</h2>
        </div>
        <p className="mt-3 max-w-3xl leading-relaxed text-slate-600">{t.trustBody}</p>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {Object.entries(t.trustParts).map(([key, text]) => (
            <li key={key} className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
              {text}
            </li>
          ))}
        </ul>
      </Card>

      <div className="text-center">
        <ButtonLink href="/signup">{tr.t.home.primaryCta}</ButtonLink>
      </div>
    </div>
  );
}

function Section({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <Card className="p-8">
      <div className="flex items-center gap-3 text-brand-700">
        {icon}
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      </div>
      <p className="mt-3 leading-relaxed text-slate-600">{body}</p>
    </Card>
  );
}
