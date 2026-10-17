/** The title block at the top of a page, so every page starts the same way. */
export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
      {intro && <p className="mt-3 text-lg leading-relaxed text-slate-600">{intro}</p>}
      {children}
    </div>
  );
}
