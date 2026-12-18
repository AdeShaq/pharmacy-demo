import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const q = next ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <AuthCard title="Sign in" intro={<>New to Drug Consult? <Link className="link font-semibold" href={`/register${q}`}>Create an account</Link></>}
      footer={
        <div className="rounded-[14px] border border-dashed border-line bg-white p-5 text-sm">
          <p className="font-bold">Demo accounts, password <code>demo1234</code></p>
          <ul className="mt-2 grid gap-1 text-ink-soft">
            <li>Customer: customer@demo.test</li><li>Pharmacist: pharmacist@demo.test</li><li>Admin: admin@demo.test</li>
          </ul>
        </div>
      }>
      <LoginForm next={next} />
    </AuthCard>
  );
}
