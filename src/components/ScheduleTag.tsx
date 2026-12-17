import { SCHEDULE, type Schedule } from "@/lib/rules";

export function ScheduleTag({ schedule }: { schedule: string }) {
  const s = SCHEDULE[schedule as Schedule];
  const tone = schedule === "PRESCRIPTION" ? "bg-ink text-white" : schedule === "PHARMACY" ? "bg-amber text-ink" : "bg-green-wash text-green-deep";
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-bold ${tone}`}>{s.label}</span>;
}
