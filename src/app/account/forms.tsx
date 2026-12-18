"use client";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { changePassword, updateProfile, type SavedState } from "../actions/auth";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { RequiredNote } from "@/components/RequiredNote";

function useResultToast(state: SavedState, ok: string, onOk?: () => void) {
  useEffect(() => {
    if (state?.ok) { toast.success(ok); onOk?.(); }
    else if (state?.error) toast.error(state.error);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
}

const submitWith = (action: (f: FormData) => void) => (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  startTransition(() => action(f));
};

export function ProfileForm({ user }: { user: { name: string; phone: string; dateOfBirth: string; allergies: string } }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  useResultToast(state, "Details saved");
  return (
    <form onSubmit={submitWith(action)} className="mt-6 grid gap-4">
      <RequiredNote />
      <label className="field"><span>Full name</span><input className="input" name="name" defaultValue={user.name} autoComplete="name" required /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field"><span>Mobile number</span><input className="input" name="phone" type="tel" defaultValue={user.phone} autoComplete="tel" placeholder="0803 123 4567" /></label>
        <label className="field"><span>Date of birth</span><input className="input" name="dateOfBirth" type="date" defaultValue={user.dateOfBirth} required /></label>
      </div>
      <label className="field"><span>Allergies to medicines</span><input className="input" name="allergies" defaultValue={user.allergies} placeholder="Leave blank if none" /></label>
      {state?.error && <p role="alert" className="rounded-lg bg-red-wash p-3 text-red">{state.error}</p>}
      <button className="btn btn-primary w-fit" disabled={pending}>{pending ? "Saving…" : "Save details"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  const form = useRef<HTMLFormElement>(null);
  useResultToast(state, "Password changed", () => form.current?.reset());
  return (
    <form ref={form} onSubmit={submitWith(action)} className="mt-6 grid gap-4">
      <RequiredNote />
      <label className="field"><span>Current password</span><PasswordInput name="current" autoComplete="current-password" /></label>
      <label className="field"><span>New password</span><PasswordInput name="password" autoComplete="new-password" minLength={8} /><small>At least 8 characters.</small></label>
      {state?.error && <p role="alert" className="rounded-lg bg-red-wash p-3 text-red">{state.error}</p>}
      <button className="btn btn-ghost w-fit" disabled={pending}>{pending ? "Changing…" : "Change password"}</button>
    </form>
  );
}
