"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Children marked data-speed drift at different rates while the section scrolls past (wide screens, motion allowed). */
export function Parallax({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      el.querySelectorAll<HTMLElement>("[data-speed]").forEach((col) => {
        const speed = Number(col.dataset.speed) || 0;
        gsap.fromTo(col, { y: speed * 1.2 }, { y: -speed * 1.2, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
    });
    return () => mm.revert();
  }, []);
  return <div ref={root} className={className}>{children}</div>;
}
