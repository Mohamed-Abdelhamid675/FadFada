import Link from "next/link";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "light" | "outlineLight";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand-700 text-white shadow-sm hover:bg-brand-800 disabled:bg-brand-300",
  secondary: "bg-white text-ink ring-1 ring-black/10 hover:bg-sand-100",
  ghost: "text-brand-700 hover:bg-brand-50",
  danger: "bg-white text-red-700 ring-1 ring-red-200 hover:bg-red-50",
  /** For dark or coloured backgrounds. */
  light: "bg-white text-brand-800 hover:bg-sand-100",
  outlineLight: "text-white ring-1 ring-white/40 hover:bg-white/10",
};

const SIZES: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-7 py-3.5 text-base",
};

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

interface StyleProps {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "primary", size = "md", className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & StyleProps) {
  return <button className={cn(BASE, VARIANTS[variant], SIZES[size], className)} {...props} />;
}

/** Looks like a button, but navigates to another page. */
export function ButtonLink({ variant = "primary", size = "md", className, ...props }: React.ComponentProps<typeof Link> & StyleProps) {
  return <Link className={cn(BASE, VARIANTS[variant], SIZES[size], className)} {...props} />;
}
