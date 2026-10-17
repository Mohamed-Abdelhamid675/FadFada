import { cn } from "@/lib/utils/cn";

type Tone = "brand" | "neutral" | "success" | "warning" | "danger";

const TONES: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700",
  neutral: "bg-sand-100 text-muted",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  danger: "bg-red-50 text-red-700",
};

export function Badge({ tone = "neutral", className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium", TONES[tone], className)} {...props} />
  );
}
