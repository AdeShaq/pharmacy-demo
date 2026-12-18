import { Icon } from "./Icon";

/** Plain GET form: search works without JavaScript and results have shareable URLs. */
export function SearchBox({ defaultValue = "", id = "q-header" }: { defaultValue?: string; id?: string }) {
  return (
    <form action="/shop" role="search" aria-label={id === "q-header" ? "Site search" : "Search medicines"} className="flex">
      <label htmlFor={id} className="sr-only">Search medicines and health products</label>
      <div className="relative flex-1">
        <Icon name="search" size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
        <input id={id} name="q" type="search" defaultValue={defaultValue} autoComplete="off" enterKeyHint="search"
          placeholder="Search medicines, symptoms or brands"
          className="h-12 w-full rounded-l-lg border border-r-0 border-line bg-white pl-11 pr-3 outline-none focus:border-green focus:ring-2 focus:ring-inset focus:ring-green-wash" />
      </div>
      <button className="h-12 rounded-r-lg bg-[#0f1412] px-5 font-bold text-white hover:bg-green-deep">Search</button>
    </form>
  );
}
