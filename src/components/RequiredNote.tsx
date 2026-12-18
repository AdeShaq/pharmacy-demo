export function RequiredNote({ className = "" }: { className?: string }) {
  return <p className={`text-sm text-ink-soft ${className}`}><span className="text-red" aria-hidden>*</span> Required</p>;
}
