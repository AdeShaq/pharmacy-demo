"use client";
import { useEffect, useState } from "react";

/** Sticky buy bar for phones. Shows only once the main buy button has scrolled out of view. */
export function MobileBuyBar({ targetId, children }: { targetId: string; children: React.ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [targetId]);
  return (
    <div aria-hidden={!show} inert={!show}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-mist bg-white px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] transition-opacity duration-150 md:hidden ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}>
      {children}
    </div>
  );
}
