"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Entrance timeline + parallax for page heroes (see PageHero in ui.tsx). */
export default function PageHeroMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero-img]", { scale: 1.15, duration: 1.4 })
        .from("[data-hero-overlay]", { opacity: 0, duration: 0.6 }, 0.2)
        .from("[data-hero-label]", { y: 15, opacity: 0, duration: 0.5 }, 0.5)
        .from("[data-hero-line]", { yPercent: 100, duration: 0.8, stagger: 0.12 }, 0.6)
        .from("[data-hero-divider]", { scaleX: 0, duration: 0.6, ease: "power3.inOut" }, 1)
        .from("[data-hero-text], [data-hero-extra]", { y: 15, opacity: 0, duration: 0.5, stagger: 0.08 }, 1.1);
      gsap.to("[data-hero-img]", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: ref },
  );
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}
