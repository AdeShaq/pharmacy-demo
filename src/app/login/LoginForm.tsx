"use client";
import { startTransition, useActionState } from "react";
import { login } from "../actions/auth";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => action(f)); }} className="mt-8 grid max-w-md gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="field"><span>Email</span><input className="input" name="email" type="email" autoComplete="email" required /></label>
      <label className="field"><span>Password</span><input className="input" name="password" type="password" autoComplete="current-password" required /></label>
      {state?.error && <p role="alert" className="rounded-lg bg-red-wash p-3 text-red">{state.error}</p>}
      <button className="btn btn-primary w-fit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
