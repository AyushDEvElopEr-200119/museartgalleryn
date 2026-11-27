"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type HomeVariant = "categories" | "works" | "artists" | "exhibitions" | "contact";

/**
 * Entrance animation for one home page section. Elements are picked up by
 * `data-anim`: "heading", "card", "grid" (the cards' trigger), "text", "left", "right".
 */
export default function HomeMotion({ variant, children, className }: { variant: HomeVariant; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = ref.current!;
      const q = gsap.utils.selector(section);
      const heading = q('[data-anim="heading"]');
      const cards = q<HTMLElement>('[data-anim="card"]');
      const grid = q('[data-anim="grid"]')[0] ?? section;

      /** Hide now, play once when `trigger` reaches `start`. */
      const enter = (targets: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars, start: string, trigger: Element = section) => {
        gsap.set(targets, from);
        ScrollTrigger.create({ trigger, start, once: true, onEnter: () => void gsap.to(targets, to) });
      };

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (variant === "categories") {
          gsap.from(heading, { y: 30, opacity: 0, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 80%" } });
          gsap.from(cards, { y: 50, opacity: 0, duration: 0.7, stagger: 0.09, ease: "power3.out", scrollTrigger: { trigger: grid, start: "top 78%" } });
        }
        if (variant === "works") {
          enter(heading, { y: 25, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, "top 85%");
        }
        if (variant === "artists") {
          gsap.from(heading, { y: 30, opacity: 0, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 80%" } });
          gsap.from(cards, { x: 40, opacity: 0, duration: 0.5, stagger: 0.07, ease: "power2.out", scrollTrigger: { trigger: grid, start: "top 80%" } });
        }
        if (variant === "exhibitions") {
          enter(heading, { y: 25, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, "top 85%");
          // Each card is wiped open from the bottom edge, then its text rises in.
          cards.forEach((card, i) => {
            gsap
              .timeline({ scrollTrigger: { trigger: card, start: "top 82%" } })
              .fromTo(card, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.inOut", delay: 0.15 * i })
              .from(card.querySelectorAll('[data-anim="text"]'), { opacity: 0, y: 20, duration: 0.5, stagger: 0.08, ease: "power2.out" }, "-=0.4");
          });
        }
      });
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        if (variant !== "contact") return;
        enter(q('[data-anim="left"] > *'), { y: 25, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 }, "top 85%");
        enter(q('[data-anim="right"]'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.2 }, "top 85%");
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [variant] },
  );

  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}
