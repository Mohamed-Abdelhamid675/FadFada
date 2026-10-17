import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getTranslator } from "@/i18n/server";

export default async function AboutPage() {
  const tr = await getTranslator();
  const t = tr.t.about;

  return (
    <div className="space-y-10">
      <PageHeader title={t.title} intro={t.intro} />

      <Card className="bg-brand-50 p-8 ring-brand-100">
        <h2 className="text-xl font-bold">{t.missionTitle}</h2>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-700">{t.missionBody}</p>
      </Card>

      <section>
        <h2 className="mb-6 text-2xl font-bold">{t.valuesTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(t.values).map((v) => (
            <Card key={v.title}>
              <h3 className="font-semibold text-brand-700">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{v.desc}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
