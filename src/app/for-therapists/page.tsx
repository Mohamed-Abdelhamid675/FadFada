import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { CheckIcon } from "@/components/ui/icons";
import { getTranslator } from "@/i18n/server";

export default async function ForTherapistsPage() {
  const tr = await getTranslator();
  const t = tr.t.forTherapists;

  return (
    <div className="space-y-10">
      <PageHeader title={t.title} intro={t.intro} />

      <div className="grid gap-6 md:grid-cols-2">
        <CheckList title={t.benefitsTitle} items={t.benefits} />
        <CheckList title={t.requirementsTitle} items={t.requirements} />
      </div>

      <p className="rounded-xl bg-brand-50 p-5 text-center font-medium text-brand-800 ring-1 ring-brand-100">{t.soon}</p>
    </div>
  );
}

function CheckList({ title, items }: { title: string; items: string[] }) {
  return (
    <Card className="p-8">
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-slate-700">
            <CheckIcon className="mt-0.5 size-5 shrink-0 text-brand-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
