import Link from "next/link";
import { ArrowIcon, HeartIcon, ShieldIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { getTranslator } from "@/i18n/server";

/** The first sign-up step: choose to join as a client or as a professional. */
export default async function SignUpChoicePage() {
  const tr = await getTranslator();
  const t = tr.t.signUpChoice;
  const options = [
    { href: "/signup/patient", icon: <HeartIcon />, ...t.patient },
    { href: "/signup/provider", icon: <ShieldIcon />, ...t.practitioner },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center [&>div]:mx-auto">
        <PageHeader title={t.title} intro={t.subtitle} />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {options.map((o) => (
          <Link
            key={o.href}
            href={o.href}
            className="group flex flex-col rounded-3xl bg-white p-8 shadow-soft ring-1 ring-black/5 transition hover:-translate-y-1 hover:ring-brand-300"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">{o.icon}</span>
            <h2 className="mt-6 text-xl font-semibold">{o.title}</h2>
            <p className="mt-3 flex-1 leading-relaxed text-muted">{o.desc}</p>
            <span className="mt-6 flex items-center gap-1.5 font-semibold text-brand-700">
              {o.cta} <ArrowIcon />
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-muted">
        {tr.t.signUp.haveAccount}{" "}
        <Link href="/signin" className="font-semibold text-brand-700 hover:underline">
          {tr.t.nav.signIn}
        </Link>
      </p>
    </div>
  );
}
