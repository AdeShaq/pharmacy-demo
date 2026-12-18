"use client";
import { useState } from "react";

/** Password field with a show/hide toggle. */
export function PasswordInput({ name, autoComplete, minLength, id }: { name: string; autoComplete: string; minLength?: number; id?: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input id={id} className="input pr-16" name={name} type={show ? "text" : "password"} autoComplete={autoComplete} minLength={minLength} required />
      <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-bold text-green hover:bg-paper">{show ? "Hide" : "Show"}</button>
    </span>
  );
}
