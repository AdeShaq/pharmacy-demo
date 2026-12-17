import Link from "next/link";

export function StaffNav({ active, admin }: { active: string; admin: boolean }) {
  const items = [["/pharmacist", "Review queue"], ...(admin ? [["/admin", "Orders"], ["/admin/inventory", "Stock and recalls"], ["/admin/audit", "Audit log"]] : [])];
  return (
    <nav aria-label="Staff" className="flex flex-wrap gap-2 border-b border-mist pb-4">
      {items.map(([href, label]) => (
        <Link key={href} href={href} aria-current={active === href ? "page" : undefined}
          className={`rounded-full px-4 py-1.5 font-bold ${active === href ? "bg-ink text-white" : "hover:bg-white"}`}>{label}</Link>
      ))}
    </nav>
  );
}
