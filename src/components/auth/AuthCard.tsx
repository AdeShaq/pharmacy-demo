export function AuthCard({ title, intro, children, footer }: { title: string; intro?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="bg-paper py-12 md:py-20">
      <div className="mx-auto w-full max-w-md px-4">
        <div className="rounded-[20px] border border-mist bg-white p-6 shadow-[0_20px_50px_-30px_rgba(15,20,18,.35)] sm:p-9">
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          {intro && <p className="mt-2 text-ink-soft">{intro}</p>}
          <div className="mt-7">{children}</div>
        </div>
        {footer && <div className="mt-6">{footer}</div>}
      </div>
    </div>
  );
}
