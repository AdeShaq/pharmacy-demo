"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CATEGORIES, categoryHref } from "@/lib/categories";
import { Icon } from "./Icon";

/** Desktop "All categories" menu: a disclosure button and a panel of links (closes on Esc, outside click and navigation). */
export function CategoryMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const params = useSearchParams();
  useEffect(() => setOpen(false), [path, params]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onClick = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onClick); };
  }, [open]);

  return (
    <div ref={root}>
      <button type="button" aria-expanded={open} aria-controls="category-panel" onClick={() => setOpen((o) => !o)}
        className="flex h-12 items-center gap-2 bg-green px-4 font-bold text-white hover:bg-green-deep">
        <Icon name="menu" size={18} />All categories<Icon name="chevronDown" size={16} className={open ? "rotate-180" : ""} />
      </button>
      {open && (
        <div id="category-panel" className="absolute inset-x-0 top-full z-40 border-b border-mist bg-white shadow-[0_18px_30px_-18px_rgba(24,33,29,.35)]">
          <ul className="container-x grid grid-cols-3 gap-x-8 py-6 xl:grid-cols-4">
            {CATEGORIES.map((c) => (
              <li key={c.name}>
                <Link href={categoryHref(c.name)} className="block rounded-md px-3 py-2.5 hover:bg-paper">
                  <span className="block font-bold">{c.name}</span>
                  <span className="block text-sm text-ink-soft">{c.blurb}</span>
                </Link>
              </li>
            ))}
            <li><Link href="/shop" className="block rounded-md px-3 py-2.5 font-bold text-green hover:bg-paper">Shop all products</Link></li>
          </ul>
        </div>
      )}
    </div>
  );
}
