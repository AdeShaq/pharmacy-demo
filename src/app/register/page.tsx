import { RegisterForm } from "./RegisterForm";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <h1 className="text-3xl font-extrabold">Create an account</h1>
      <p className="mt-2 text-ink-soft">Your pharmacist uses your date of birth and allergies to check medicines are safe for you.</p>
      <RegisterForm next={next} />
    </div>
  );
}
