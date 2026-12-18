import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { logout } from "../actions/auth";
import { Icon } from "@/components/Icon";
import { ProfileForm, PasswordForm } from "./forms";

export const metadata = { title: "My account" };

export default async function Account() {
  const s = await requireRole();
  const [user, orders] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: s.uid }, select: { name: true, email: true, phone: true, dateOfBirth: true, allergies: true, role: true } }),
    db.order.count({ where: { userId: s.uid } }),
  ]);
  return (
    <div className="container-x max-w-5xl py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-green">My account</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-1 text-ink-soft">{user.email}</p>
        </div>
        <form action={logout}><button className="btn btn-ghost"><Icon name="x" size={16} />Sign out</button></form>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link href="/orders" className="rounded-[14px] border border-mist p-5 hover:border-ink"><p className="text-sm text-ink-soft">Orders</p><p className="mt-1 text-2xl font-extrabold">{orders}</p><p className="mt-2 text-sm font-semibold text-green">View my orders</p></Link>
        <Link href="/shop" className="rounded-[14px] border border-mist p-5 hover:border-ink"><p className="text-sm text-ink-soft">Shop</p><p className="mt-1 font-bold">Medicines and health products</p><p className="mt-2 text-sm font-semibold text-green">Continue shopping</p></Link>
        <Link href="/prescriptions" className="rounded-[14px] border border-mist p-5 hover:border-ink"><p className="text-sm text-ink-soft">Prescriptions</p><p className="mt-1 font-bold">Upload at checkout</p><p className="mt-2 text-sm font-semibold text-green">How it works</p></Link>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[14px] border border-mist p-6 sm:p-8" aria-labelledby="details">
          <h2 id="details" className="text-xl font-bold">Personal and health details</h2>
          <p className="mt-1 text-sm text-ink-soft">Your pharmacist checks these against every order.</p>
          <ProfileForm user={{ name: user.name, phone: user.phone ?? "", dateOfBirth: user.dateOfBirth ?? "", allergies: user.allergies ?? "" }} />
        </section>
        <section className="h-fit rounded-[14px] border border-mist p-6 sm:p-8" aria-labelledby="pw">
          <h2 id="pw" className="text-xl font-bold">Change password</h2>
          <PasswordForm />
        </section>
      </div>
    </div>
  );
}
