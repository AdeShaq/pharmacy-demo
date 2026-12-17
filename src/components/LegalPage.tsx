export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="legal mx-auto max-w-[68ch] px-4 py-14">
      <h1 className="text-4xl font-extrabold">{title}</h1>
      <p className="mt-2 text-ink-soft">Last updated {updated}</p>
      <p className="mt-6 rounded-lg border-2 border-amber bg-amber-wash p-4">
        This is a demo template. Sections marked <b>Needs legal review</b> must be checked by a lawyer who knows the pharmacy and data protection law where you trade, before this store goes live.
      </p>
      {children}
    </article>
  );
}

export const Review = () => <span className="ml-2 inline-block rounded bg-amber px-1.5 align-middle font-sans text-xs font-bold text-ink">Needs legal review</span>;
