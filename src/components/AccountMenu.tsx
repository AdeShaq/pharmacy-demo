"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/auth";
import { Icon } from "./Icon";

/** Header account control: sign in / create account when signed out, a menu with sign out when signed in. */
export function AccountMenu({ name, staff, admin }: { name: string | null; staff: boolean; admin: boolean }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const click = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", key); document.addEventListener("mousedown", click);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("mousedown", click); };
  }, [open]);

  if (!name) {
    return (
      <div className="flex items-center gap-1">
        <Link href="/login" className="btn btn-sm px-3 hover:bg-paper"><Icon name="user" size={20} /><span className="max-sm:sr-only">Sign in</span></Link>
        <Link href="/register" className="btn btn-primary btn-sm hidden px-4 lg:inline-flex">Create account</Link>
      </div>
    );
  }
  const item = "flex min-h-11 items-center gap-2.5 rounded-lg px-3 hover:bg-paper";
  return (
    <div ref={root} className="relative">
      <button type="button" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((o) => !o)} className="btn btn-sm px-3 hover:bg-paper">
        <span className="grid size-7 place-items-center rounded-full bg-green text-xs font-bold text-white">{name.slice(0, 1).toUpperCase()}</span>
        <span className="max-sm:sr-only">{name.split(" ")[0]}</span><Icon name="chevronDown" size={16} className="max-sm:hidden" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-mist bg-white p-2 shadow-[0_20px_40px_-20px_rgba(15,20,18,.35)]">
          <p className="px-3 pb-2 pt-1 text-sm text-ink-soft">Signed in as <b className="text-ink">{name}</b></p>
          <Link role="menuitem" href="/account" className={item}><Icon name="user" size={18} />My account</Link>
          <Link role="menuitem" href="/orders" className={item}><Icon name="bag" size={18} />My orders</Link>
          {staff && <Link role="menuitem" href="/pharmacist" className={item}><Icon name="shield" size={18} />Review queue</Link>}
          {admin && <Link role="menuitem" href="/admin" className={item}><Icon name="card" size={18} />Admin</Link>}
          <form action={logout} className="mt-1 border-t border-mist pt-1"><button role="menuitem" className={`${item} w-full text-red`}><Icon name="x" size={18} />Sign out</button></form>
        </div>
      )}
    </div>
  );
}
