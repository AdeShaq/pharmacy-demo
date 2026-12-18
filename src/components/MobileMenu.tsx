"use client";
// Side sheet built on Radix Dialog, after the shadcn/ui Sheet component (MIT): focus is trapped,
// Esc closes it, the page behind does not scroll, and focus returns to the menu button.
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CATEGORIES, categoryHref } from "@/lib/categories";
import { BUSINESS, fullAddress } from "@/lib/business";
import { NAV_LINKS } from "./nav";
import { logout } from "@/app/actions/auth";
import { Icon } from "./Icon";

export function MobileMenu({ signedIn, staff, admin }: { signedIn: boolean; staff: boolean; admin: boolean }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const params = useSearchParams();
  useEffect(() => setOpen(false), [path, params]);
  const row = "flex min-h-12 items-center justify-between gap-3 border-b border-mist px-5 font-bold";

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="-ml-2 grid size-11 place-items-center rounded-md hover:bg-paper lg:hidden" aria-label="Open menu">
        <Icon name="menu" size={24} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fade fixed inset-0 z-50 bg-ink/50" />
        <Dialog.Content className="sheet-in fixed inset-y-0 left-0 z-50 flex w-[min(88vw,360px)] flex-col overflow-y-auto bg-white pb-[env(safe-area-inset-bottom)]">
          <div className="flex items-center justify-between border-b border-mist px-5 py-3">
            <Dialog.Title className="text-lg font-extrabold">{BUSINESS.name}</Dialog.Title>
            <Dialog.Close className="-mr-2 grid size-11 place-items-center rounded-md hover:bg-paper" aria-label="Close menu"><Icon name="x" size={22} /></Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Site navigation and product categories</Dialog.Description>
          <nav aria-label="Menu">
            <ul>
              {NAV_LINKS.map(([href, label]) => <li key={href}><Link href={href} className={row}>{label}<Icon name="chevronRight" size={18} /></Link></li>)}
              {signedIn ? (
                <>
                  <li><Link href="/account" className={row}>My account<Icon name="chevronRight" size={18} /></Link></li>
                  <li><Link href="/orders" className={row}>My orders<Icon name="chevronRight" size={18} /></Link></li>
                </>
              ) : (
                <>
                  <li><Link href="/login" className={row}>Sign in<Icon name="chevronRight" size={18} /></Link></li>
                  <li><Link href="/register" className={row}>Create an account<Icon name="chevronRight" size={18} /></Link></li>
                </>
              )}
              {staff && <li><Link href="/pharmacist" className={row}>Review queue<Icon name="chevronRight" size={18} /></Link></li>}
              {admin && <li><Link href="/admin" className={row}>Admin<Icon name="chevronRight" size={18} /></Link></li>}
              {signedIn && <li><form action={logout}><button className={`${row} w-full text-red`}>Sign out<Icon name="x" size={18} /></button></form></li>}
            </ul>
            <p className="px-5 pb-1 pt-6 text-sm font-bold text-ink-soft">Categories</p>
            <ul>
              {CATEGORIES.map((c) => <li key={c.name}><Link href={categoryHref(c.name)} className="flex min-h-11 items-center px-5 hover:bg-paper">{c.name}</Link></li>)}
              <li><Link href="/shop" className="flex min-h-11 items-center px-5 font-bold text-green hover:bg-paper">Shop all products</Link></li>
            </ul>
          </nav>
          <div className="mt-auto border-t border-mist bg-paper px-5 py-5 text-sm">
            <p className="font-bold">{BUSINESS.name}</p>
            <p className="mt-1">{fullAddress}</p>
            <p className="text-ink-soft">{BUSINESS.landmark}</p>
            <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-block font-bold">Get directions</a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
