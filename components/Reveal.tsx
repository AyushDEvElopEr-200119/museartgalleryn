"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Fades and lifts every `[data-reveal]` element inside it when it scrolls into
 * view. `data-reveal="left"` / `"right"` slide in sideways instead; items in the
 * same row are staggered.
 */
export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", ref.current);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(items, { opacity: 1 });
        return;
      }
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            {
              opacity: 0,
              y: (_i, el: HTMLElement) => (el.dataset.reveal === "left" || el.dataset.reveal === "right" ? 0 : 28),
              x: (_i, el: HTMLElement) => (el.dataset.reveal === "left" ? -50 : el.dataset.reveal === "right" ? 50 : 0),
            },
            { opacity: 1, y: 0, x: 0, duration: 0.7, ease: "power3.out", stagger: 0.08, overwrite: true },
          ),
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
