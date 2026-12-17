export function InfoPage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <article className="container-x max-w-5xl py-10 md:py-14">
      <h1 className="text-3xl font-extrabold md:text-4xl">{title}</h1>
      {intro && <p className="mt-4 max-w-[60ch] text-lg text-ink-soft">{intro}</p>}
      <div className="mt-10">{children}</div>
    </article>
  );
}
