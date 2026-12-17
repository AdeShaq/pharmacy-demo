import type { Schedule } from "@/lib/rules";

type Props = { brand: string; strength: string; form: string; color: string; schedule: string; size?: "sm" | "lg"; coldChain?: boolean };

/** A drawn medicine carton, so the catalog needs no stock photography. */
export function Pack({ brand, strength, form, color, schedule, size = "sm", coldChain }: Props) {
  const lg = size === "lg";
  return (
    <div aria-hidden className={`relative mx-auto flex flex-col overflow-hidden rounded-[4px] bg-white shadow-[0_1px_0_#c9d3cd,0_10px_24px_-12px_rgba(22,32,43,.35)] ${lg ? "h-64 w-48" : "h-36 w-28"}`}>
      <div style={{ background: color }} className={lg ? "h-16" : "h-9"} />
      <div style={{ background: color }} className="absolute right-0 top-0 h-full w-[10%] opacity-80" />
      <div className={`flex flex-1 flex-col ${lg ? "p-4" : "p-2"}`}>
        <span className={`font-bold uppercase tracking-wide text-ink-soft ${lg ? "text-xs" : "text-[9px]"}`}>{brand}</span>
        <span className={`font-display font-extrabold leading-none ${lg ? "mt-1 text-3xl" : "mt-0.5 text-base"}`}>{strength}</span>
        <span className={`text-ink-soft ${lg ? "mt-1 text-sm" : "text-[10px]"}`}>{form}</span>
        <div className="mt-auto flex items-center gap-1">
          {schedule !== "OTC" && <ScheduleMark schedule={schedule as Schedule} small={!lg} />}
          {coldChain && <span className={`rounded-sm bg-sky-100 px-1 font-bold text-sky-900 ${lg ? "text-xs" : "text-[9px]"}`}>2–8 °C</span>}
        </div>
      </div>
    </div>
  );
}

export function ScheduleMark({ schedule, small }: { schedule: Schedule; small?: boolean }) {
  const rx = schedule === "PRESCRIPTION";
  return (
    <span className={`inline-block rounded-sm border-[1.5px] font-display font-extrabold leading-none ${rx ? "border-ink text-ink" : "border-ink bg-amber text-ink"} ${small ? "px-1 py-[2px] text-[9px]" : "px-1.5 py-1 text-xs"}`}>
      {rx ? "Rx" : "P"}
    </span>
  );
}
