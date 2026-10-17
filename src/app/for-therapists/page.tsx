import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { CheckIcon } from "@/components/ui/icons";
import { getTranslator } from "@/i18n/server";

export default async function ForTherapistsPage() {
  const tr = await getTranslator();
  const t = tr.t.forTherapists;

  return (
    <div className="space-y-10">
      <PageHeader title={t.title} intro={t.intro}>
        <ButtonLink href="/signup/provider" size="lg" className="mt-8">
          {t.apply}
        </ButtonLink>
      </PageHeader>

      <div className="grid gap-6 md:grid-cols-2">
        <CheckList title={t.benefitsTitle} items={t.benefits} />
        <CheckList title={t.requirementsTitle} items={t.requirements} />
      </div>

      <div className="rounded-3xl bg-brand-50 p-8 text-center">
        <p className="text-lg text-brand-900">{t.soon}</p>
        <ButtonLink href="/signup/provider" className="mt-5">
          {t.apply}
        </ButtonLink>
      </div>
    </div>
  );
}

function CheckList({ title, items }: { title: string; items: string[] }) {
  return (
    <Card className="p-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-ink">
            <CheckIcon className="mt-0.5 size-5 shrink-0 text-brand-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
