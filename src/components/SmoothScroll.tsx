"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
let lenis: Lenis | null = null;

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger effects stay in step.
 * Off for visitors who ask for reduced motion, and paused while a menu or dialog locks the page.
 */
export function SmoothScroll() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Radix dialogs lock scrolling on <body>; pause Lenis while that lock is in place.
    const body = document.body;
    const sync = () => (body.hasAttribute("data-scroll-locked") || body.style.overflow === "hidden" ? lenis?.stop() : lenis?.start());
    const mo = new MutationObserver(sync);
    mo.observe(body, { attributes: true, attributeFilter: ["style", "data-scroll-locked"] });

    return () => { mo.disconnect(); gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; };
  }, []);

  // New page: start at the top and let ScrollTrigger measure the new layout.
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
    const t = setTimeout(() => ScrollTrigger.refresh(), 150);
    return () => clearTimeout(t);
  }, [path]);

  return null;
}
