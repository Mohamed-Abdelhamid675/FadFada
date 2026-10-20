import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { TherapistAvatar } from "@/components/therapists/TherapistAvatar";
import { TrustPanel } from "@/components/therapists/TrustPanel";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { services } from "@/core/container";
import { getTranslator } from "@/i18n/server";

export default async function TherapistProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await services.therapists.refresh();
  const therapist = services.therapists.getById(id);
  if (!therapist) notFound();

  const tr = await getTranslator();
  const t = tr.t.profile;
  const th = therapist;

  return (
    <div className="space-y-6">
      <Link href="/therapists" className="text-sm text-brand-700 hover:underline">
        {t.back}
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="flex flex-wrap items-start gap-5">
            <TherapistAvatar therapist={th} tr={tr} large />
            <div className="flex-1 space-y-2">
              <h1 className="text-2xl font-bold">{th.displayName(tr.locale)}</h1>
              <p className="text-muted">{tr.pick(th.title)}</p>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="success">✓ {tr.t.therapists.verified}</Badge>
                <Badge tone={th.kind === "coach" ? "warning" : "brand"}>{tr.t.kinds[th.kind]}</Badge>
                <Badge>{tr.t.tiers[th.tier]}</Badge>
                {th.faithSensitive && <Badge>{tr.t.therapists.faithSensitive}</Badge>}
              </div>
            </div>
          </Card>

          {th.kind === "coach" && (
            <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">{t.coachNotice}</p>
          )}

          <Card className="space-y-5">
            <Section title={t.about}>
              <p className="leading-relaxed text-ink">{tr.pick(th.bio)}</p>
            </Section>
            <Section title={t.specialties}>
              <div className="flex flex-wrap gap-1.5">
                {th.specialties.map((s) => (
                  <Badge key={s} tone="brand">
                    {tr.t.specialties[s]}
                  </Badge>
                ))}
              </div>
            </Section>
            <div className="grid gap-5 sm:grid-cols-2">
              <Section title={t.languages}>
                <p>{th.languages.map((l) => tr.t.languageNames[l]).join(tr.locale === "ar" ? "، " : ", ")}</p>
              </Section>
              <Section title={t.experience}>
                <p>{tr.format(tr.t.therapists.years, { n: th.yearsExperience })}</p>
              </Section>
            </div>
            <Section title={t.credentials}>
              <ul className="space-y-2">
                {th.credentials
                  .filter((c) => c.verified)
                  .map((c) => (
                    <li key={c.type} className="flex items-start gap-2 text-sm">
                      <span className="text-emerald-600">✓</span>
                      <span>
                        <span className="font-medium">{tr.pick(c.title)}</span>
                        <span className="text-muted"> · {tr.pick(c.issuer)}</span>
                      </span>
                    </li>
                  ))}
              </ul>
              <p className="mt-2 text-xs text-muted">{t.verifiedBy}</p>
            </Section>
          </Card>

          <TrustPanel score={th.trustScore} tr={tr} />
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <BookingWidget therapistId={th.id} />
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{title}</h2>
      {children}
    </section>
  );
}
