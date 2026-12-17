"use client";
import Link from "next/link";
import { startTransition, useActionState } from "react";
import { register } from "../actions/auth";

export function RegisterForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(register, undefined);
  return (
    <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => action(f)); }} className="mt-8 grid gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="field"><span>Full name</span><input className="input" name="name" autoComplete="name" required /></label>
      <label className="field"><span>Email</span><input className="input" name="email" type="email" autoComplete="email" required /></label>
      <label className="field"><span>Password</span><input className="input" name="password" type="password" autoComplete="new-password" minLength={8} required /><small>At least 8 characters.</small></label>
      <label className="field"><span>Date of birth</span><input className="input" name="dateOfBirth" type="date" required /></label>
      <label className="field"><span>Allergies to medicines</span><input className="input" name="allergies" placeholder="For example: penicillin, sulfa drugs" /><small>Leave blank if none.</small></label>
      <label className="flex items-start gap-2">
        <input type="checkbox" name="consent" className="mt-1.5 size-4 accent-green" required />
        <span>I agree that {`the pharmacy`} may use my health details to check and supply my medicines, as described in the <Link className="link" href="/privacy" target="_blank">privacy policy</Link>.</span>
      </label>
      {state?.error && <p role="alert" className="rounded-lg bg-red-wash p-3 text-red">{state.error}</p>}
      <button className="btn btn-primary w-fit" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
    </form>
  );
}
