import Link from "next/link";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto grid max-w-4xl gap-10 px-4 py-14 md:grid-cols-[1fr_280px]">
      <section>
        <h1 className="text-3xl font-extrabold">Sign in</h1>
        <p className="mt-2 text-ink-soft">New here? <Link className="link" href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</Link></p>
        <LoginForm next={next} />
      </section>
      <aside className="panel h-fit p-5 text-sm">
        <h2 className="text-lg font-bold">Demo accounts</h2>
        <p className="mt-1 text-ink-soft">Password for all: <code className="font-bold text-ink">demo1234</code></p>
        <dl className="mt-3 grid gap-2">
          <div><dt className="font-bold">Customer</dt><dd>customer@demo.test</dd></div>
          <div><dt className="font-bold">Pharmacist</dt><dd>pharmacist@demo.test</dd></div>
          <div><dt className="font-bold">Admin</dt><dd>admin@demo.test</dd></div>
        </dl>
      </aside>
    </div>
  );
}
