import { SCHEDULE, type Schedule } from "@/lib/rules";

export function ScheduleTag({ schedule, small }: { schedule: string; small?: boolean }) {
  const s = SCHEDULE[schedule as Schedule];
  const tone = schedule === "PRESCRIPTION" ? "bg-ink text-white" : schedule === "PHARMACY" ? "bg-amber text-ink" : "bg-green-wash text-green-deep";
  return <span className={`inline-block rounded font-bold ${small ? "px-1.5 py-0.5 text-xs" : "px-2 py-0.5 text-sm"} ${tone}`}>{s.label}</span>;
}
