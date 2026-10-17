"use client";

import type { TherapistFilters as Filters } from "@/core/services/TherapistSearchService";
import { SPECIALTIES } from "@/core/types";
import { useTranslator } from "@/i18n/LocaleProvider";
import { Field, Select, TextInput } from "../ui/form";

const PRICE_LIMITS = [400, 600, 800, 1200];

export function TherapistFilters({ value, onChange }: { value: Filters; onChange: (next: Filters) => void }) {
  const tr = useTranslator();
  const t = tr.t.therapists;
  const set = <K extends keyof Filters>(key: K, v: Filters[K]) => onChange({ ...value, [key]: v });

  return (
    <div className="grid gap-4 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-black/5 sm:grid-cols-2 lg:grid-cols-7">
      <div className="sm:col-span-2">
        <Field label={t.search}>
          <TextInput value={value.query} onChange={(e) => set("query", e.target.value)} />
        </Field>
      </div>
      <Field label={t.specialty}>
        <Select value={value.specialty} onChange={(e) => set("specialty", e.target.value as Filters["specialty"])}>
          <option value="any">{t.any}</option>
          {SPECIALTIES.map((s) => (
            <option key={s} value={s}>
              {tr.t.specialties[s]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t.kind}>
        <Select value={value.kind} onChange={(e) => set("kind", e.target.value as Filters["kind"])}>
          <option value="any">{t.any}</option>
          <option value="therapist">{tr.t.kinds.therapist}</option>
          <option value="coach">{tr.t.kinds.coach}</option>
        </Select>
      </Field>
      <Field label={t.gender}>
        <Select value={value.gender} onChange={(e) => set("gender", e.target.value as Filters["gender"])}>
          <option value="any">{t.any}</option>
          <option value="female">{tr.t.genders.female}</option>
          <option value="male">{tr.t.genders.male}</option>
        </Select>
      </Field>
      <Field label={t.language}>
        <Select value={value.language} onChange={(e) => set("language", e.target.value as Filters["language"])}>
          <option value="any">{t.any}</option>
          <option value="ar">{tr.t.languageNames.ar}</option>
          <option value="en">{tr.t.languageNames.en}</option>
        </Select>
      </Field>
      <Field label={t.maxPrice}>
        <Select
          value={value.maxPriceEGP ?? "any"}
          onChange={(e) => set("maxPriceEGP", e.target.value === "any" ? null : Number(e.target.value))}
        >
          <option value="any">{t.any}</option>
          {PRICE_LIMITS.map((p) => (
            <option key={p} value={p}>
              {tr.price(p)}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}
