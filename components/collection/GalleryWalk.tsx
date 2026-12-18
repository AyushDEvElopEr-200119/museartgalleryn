"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowUpRight } from "../icons";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const pad = (n: number) => String(n).padStart(2, "0");

export type WalkWork = { code: string; title: string; image: string; meta: string };

/**
 * "Gallery walk": a row of works shown whole, each with a museum label. On wide
 * screens the section holds still while scrolling carries the row sideways, as
 * if walking along a gallery wall; on phones it is a swipeable row.
 */
export default function GalleryWalk({ works, total }: { works: WalkWork[]; total: number }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const pin = q<HTMLElement>("[data-walk-pin]")[0];
      const track = q<HTMLElement>("[data-walk-track]")[0];
      const bar = q<HTMLElement>("[data-walk-bar]")[0];
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const headerHeight = () => document.querySelector("header")?.offsetHeight ?? 0;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const walk = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: () => `top ${headerHeight()}`,
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
          },
        });

        // Each work steps forward as it reaches the middle of the wall.
        q<HTMLElement>("[data-walk-card]").forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0.35, scale: 0.9 },
            {
              opacity: 1,
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: walk, start: "left 100%", end: "left 55%", scrub: true },
            },
          );
        });

        // Widths are only known once the pictures load: measure again then.
        let pending: number | undefined;
        const remeasure = () => {
          window.clearTimeout(pending);
          pending = window.setTimeout(() => ScrollTrigger.refresh(), 120);
        };
        const imgs = q<HTMLImageElement>("[data-walk-card] img");
        imgs.forEach((img) => !img.complete && img.addEventListener("load", remeasure));
        return () => {
          window.clearTimeout(pending);
          imgs.forEach((img) => img.removeEventListener("load", remeasure));
        };
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          q("[data-walk-head] > *"),
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 75%", once: true } },
        );
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Gallery walk" className="relative overflow-hidden border-t border-ink/10 bg-[#f7f3ec] text-ink">
      <div data-walk-pin className="flex flex-col justify-center py-16 md:py-20 lg:h-[calc(100svh-7rem)] lg:py-0">
        <div data-walk-head className="mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-6 md:px-12">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#8f7430]">Gallery walk</p>
            <h2 className="mt-3 font-display text-4xl font-light leading-none md:text-6xl">
              Selected <span className="italic text-[#8f7430]">works</span>
            </h2>
          </div>
          <div className="hidden w-56 lg:block">
            <p className="flex justify-between text-[10px] uppercase tracking-[0.3em] text-ink/50">
              <span>Scroll to walk</span>
              <span className="font-mono tracking-normal">{pad(works.length)}</span>
            </p>
            <div className="mt-3 h-px bg-ink/15">
              <div data-walk-bar className="h-full origin-left scale-x-0 bg-accent" />
            </div>
          </div>
        </div>

        <div className="no-scrollbar mt-10 snap-x snap-mandatory overflow-x-auto lg:mt-12 lg:snap-none lg:overflow-visible" data-lenis-prevent-horizontal>
          <ul data-walk-track className="flex w-max items-end gap-8 px-6 md:gap-10 md:px-12 lg:gap-16 lg:pl-[max(3rem,calc((100vw-80rem)/2+3rem))] lg:pr-[12vw]">
            {works.map((w, i) => (
              <li key={w.code} data-walk-card className="shrink-0 snap-start">
                <Link href={`/artwork/${w.code}`} className="group block">
                  <div className="bg-white p-2.5 shadow-[0_30px_60px_-28px_rgba(70,45,20,0.5)] ring-1 ring-ink/5 md:p-3.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={w.image}
                      alt={w.title}
                      className="block h-auto max-h-[42svh] w-auto max-w-[78vw] bg-surface object-contain transition-transform duration-700 group-hover:scale-[1.03] md:max-h-[46svh] lg:h-[44svh] lg:max-h-[460px] lg:max-w-[46vw]"
                    />
                  </div>
                  {/* museum label */}
                  <div className="mt-5 flex max-w-[min(78vw,380px)] items-start gap-4">
                    <span className="pt-1 font-mono text-[10px] text-[#8f7430]">{pad(i + 1)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-xl leading-tight md:text-2xl">{w.title}</p>
                      {w.meta && <p className="mt-1 truncate text-xs text-ink/50">{w.meta}</p>}
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink/60 transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
            <li data-walk-card className="flex shrink-0 snap-start items-center self-center pb-16">
              <a href="#works" className="group flex h-44 w-44 flex-col items-center justify-center gap-3 rounded-full bg-ink text-center text-sm text-[#f6f1e7] transition-colors duration-300 hover:bg-accent md:h-52 md:w-52">
                <span className="font-display text-4xl font-light">{total}</span>
                <span className="text-[10px] uppercase tracking-[0.3em]">See every work</span>
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-1" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
