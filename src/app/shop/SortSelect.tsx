"use client";
import { useRouter } from "next/navigation";

/** Sorting is a GET form so it works without JavaScript; with JavaScript it applies on change. */
export function SortSelect({ value, options, hidden }: { value: string; options: Record<string, string>; hidden: Record<string, string> }) {
  const router = useRouter();
  return (
    <form action="/shop" className="flex items-center gap-2">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <label htmlFor="sort" className="text-sm font-bold">Sort by</label>
      <select id="sort" name="sort" defaultValue={value} className="input w-auto py-1.5"
        onChange={(e) => {
          const p = new URLSearchParams({ ...hidden, sort: e.target.value });
          router.push(`/shop?${p}`);
        }}>
        {Object.entries(options).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
      </select>
      <noscript><button className="btn btn-sm btn-ghost">Apply</button></noscript>
    </form>
  );
}
