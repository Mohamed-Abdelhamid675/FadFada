"use client";

import { useState } from "react";
import { services } from "@/core/container";
import { PractitionerPolicy, type DocumentType } from "@/core/policies/PractitionerPolicy";
import type { FieldErrorCode } from "@/core/services/PractitionerOnboardingService";
import { useTranslator } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils/cn";
import { CheckIcon } from "../../ui/icons";
import type { StepProps } from "./types";

/** Step 5: upload the documents this type of professional needs. */
export function DocumentsStep({ draft, update, errorFor }: StepProps) {
  const tr = useTranslator();
  const t = tr.t.onboarding.documents;
  const [fileErrors, setFileErrors] = useState<Partial<Record<DocumentType, FieldErrorCode>>>({});
  if (!draft.type) return null;

  const required = PractitionerPolicy.for(draft.type).requiredDocuments();

  const attach = (doc: DocumentType, file: File | undefined) => {
    if (!file) return;
    const problem = services.onboarding.checkFile(file);
    setFileErrors((e) => ({ ...e, [doc]: problem ?? undefined }));
    if (problem) return;
    // Keep the file itself (uploaded on submit) and its details (shown here).
    update({
      files: { ...draft.files, [doc]: file },
      documents: {
        ...draft.documents,
        [doc]: { name: file.name, size: file.size, type: file.type, uploadedAt: new Date().toISOString() },
      },
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">{t.title}</h2>
        <p className="mt-1 text-sm text-muted">{t.intro}</p>
      </div>

      <ul className="space-y-3">
        {required.map((doc) => {
          const file = draft.documents[doc];
          const error = fileErrors[doc] ? tr.t.onboarding.errors[fileErrors[doc]!] : errorFor(`documents.${doc}`);
          return (
            <li key={doc} className={cn("rounded-2xl bg-white p-4 ring-1", error ? "ring-red-200" : "ring-black/10")}>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                    file ? "bg-brand-700 text-white" : "bg-sand-100 text-muted",
                  )}
                >
                  {file ? <CheckIcon className="size-4" /> : <span className="size-2 rounded-full bg-current" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{t.types[doc]}</p>
                  {file && (
                    <p className="truncate text-xs text-muted" dir="ltr" style={{ textAlign: "start" }}>
                      {file.name} · {Math.max(1, Math.round(file.size / 1024))} KB
                    </p>
                  )}
                </div>
                <label className="cursor-pointer rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">
                  {file ? t.replace : t.choose}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="sr-only"
                    onChange={(e) => attach(doc, e.target.files?.[0])}
                  />
                </label>
              </div>
              {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-muted">{t.demoNote}</p>
    </div>
  );
}
