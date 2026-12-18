import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "./RegisterForm";

export const metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const q = next ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <AuthCard title="Create an account" intro={<>Already have one? <Link className="link font-semibold" href={`/login${q}`}>Sign in</Link></>}>
      <p className="mb-5 rounded-lg bg-green-wash p-3 text-sm text-green-deep">Your pharmacist uses your date of birth and allergies to check medicines are safe for you.</p>
      <RegisterForm next={next} />
    </AuthCard>
  );
}
