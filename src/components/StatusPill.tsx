import { STATUS } from "@/lib/rules";

const TONES = { wait: "bg-amber-wash text-[#6b5200] border-amber", ok: "bg-green-wash text-green-deep border-green", stop: "bg-red-wash text-red border-red", done: "bg-white text-ink border-ink" };

export function StatusPill({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, tone: "done" as const };
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-sm font-bold ${TONES[s.tone]}`}>{s.label}</span>;
}
