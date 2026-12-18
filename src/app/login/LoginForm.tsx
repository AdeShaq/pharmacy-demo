"use client";
import { startTransition, useActionState } from "react";
import { login } from "../actions/auth";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { RequiredNote } from "@/components/RequiredNote";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => action(f)); }} className="grid gap-4">
      <RequiredNote />
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="field"><span>Email</span><input className="input" name="email" type="email" autoComplete="email" required /></label>
      <label className="field"><span>Password</span><PasswordInput name="password" autoComplete="current-password" /></label>
      {state?.error && <p role="alert" className="rounded-lg bg-red-wash p-3 text-red">{state.error}</p>}
      <button className="btn btn-primary mt-2 w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
