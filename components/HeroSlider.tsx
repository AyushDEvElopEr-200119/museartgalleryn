"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, MessageCircle } from "./icons";
import type { Slide } from "./hero/types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type HeroSlide = Slide & { thumbs: string[]; count: number };
export type HeroIntro = { eyebrow: string; title: string[]; text: string; cta: { label: string; href: string } };

const REDUCED = "(prefers-reduced-motion: reduce)";
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Home hero: a dark gallery wall filling the whole screen, under the floating
 * header. A centred headline sits above three arched frames, one per line of
 * business, hung as a triptych with the middle one tallest. Each frame opens
 * its collection.
 */
export default function HeroSlider({ intro, slides, whatsapp }: { intro: HeroIntro; slides: HeroSlide[]; whatsapp: string }) {
  const root = useRef<HTMLElement>(null);
  const middle = Math.floor(slides.length / 2);

  useGSAP(
    () => {
      if (window.matchMedia(REDUCED).matches) {
        gsap.set("[data-intro]", { autoAlpha: 1 });
        return;
      }
      const q = gsap.utils.selector(root.current!);
      const arches = q<HTMLElement>("[data-arch]");
      const order = arches.map((_, i) => Math.abs(i - middle)); // middle first, then outwards

      gsap
        .timeline({ defaults: { ease: "power3.out" }, delay: 0.1 })
        .fromTo(q("[data-glow]"), { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 2, ease: "expo.out" }, 0)
        .fromTo(q("[data-eyebrow]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.1)
        .fromTo(q("[data-char]"), { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: 0.022, ease: "power4.out" }, 0.15)
        .fromTo(q("[data-dot]"), { scale: 0 }, { scale: 1, duration: 0.8, ease: "back.out(3)" }, 0.9)
        .fromTo(q("[data-side] > *"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.6)
        .fromTo(
          arches,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath", duration: 1.4, ease: "power4.inOut", delay: (i) => order[i] * 0.14 },
          0.45,
        )
        .fromTo(q("[data-arch-img]"), { scale: 1.35 }, { scale: 1.05, duration: 2, delay: (i) => order[i] * 0.14 }, 0.45)
        .fromTo(q("[data-label]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, 1.4)
        .fromTo(q("[data-floor]"), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "power3.inOut" }, 0.6);

      // Leaving the hero: the headline lifts away, the frames sink slowly.
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
        .to("[data-lift]", { yPercent: -30, opacity: 0, ease: "none" }, 0)
        .to(arches, { y: (i) => 60 + order[i] * 40, ease: "none" }, 0)
        .to(q("[data-glow]"), { yPercent: 30, opacity: 0, ease: "none" }, 0);
    },
    { scope: root },
  );

  const lastLine = intro.title.length - 1;

  return (
    <section
      ref={root}
      aria-label="Muse Gallerie"
      className="relative isolate flex h-svh min-h-[640px] flex-col overflow-hidden bg-[#15120f] text-[#f6f1e7]"
    >
      {/* Warm light on the wall, behind the middle frame */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div data-glow className="absolute left-1/2 top-[38%] h-[min(80vw,820px)] w-[min(80vw,820px)] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(252,198,124,0.22),rgba(200,181,112,0.08)_45%,transparent_70%)]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/50 to-transparent" />
      </div>
      <div aria-hidden className="hero-grain pointer-events-none absolute inset-0 -z-10 !mix-blend-screen" />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pt-24 md:px-12 md:pt-[clamp(6.5rem,15svh,9rem)]">
        {/* Headline */}
        <div data-lift className="flex shrink-0 flex-col items-center text-center">
          <p data-eyebrow data-intro className="flex items-center gap-3 whitespace-nowrap text-[10px] uppercase tracking-[0.3em] text-gold-light sm:gap-4 sm:text-[11px] sm:tracking-[0.35em]">
            <span className="h-px w-5 bg-gold-light/50 sm:w-8" />
            {intro.eyebrow}
            <span className="h-px w-5 bg-gold-light/50 sm:w-8" />
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.8rem,min(7.5vw,10svh),7.5rem)] font-light leading-[0.9] tracking-[-0.02em]">
            {intro.title.map((line, l) => {
              const words = line.split(" ");
              return (
                <span key={line} className="block overflow-hidden pb-[0.08em]">
                  {words.map((word, w) => (
                    <span key={w} className={`inline-block ${l === lastLine && w === words.length - 1 ? "italic text-gold-light" : ""}`}>
                      {[...word].map((ch, c) => (
                        <span key={c} data-char className="inline-block">
                          {ch}
                        </span>
                      ))}
                      {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
                    </span>
                  ))}
                  {l === lastLine && <span data-dot aria-hidden className="ml-[0.08em] inline-block h-[0.14em] w-[0.14em] rounded-full bg-[#d0714f]" />}
                </span>
              );
            })}
          </h1>
          <div data-side className="mt-4 flex flex-col items-center md:mt-[clamp(1rem,3svh,1.75rem)]">
            <p data-intro className="max-w-md text-[15px] leading-relaxed text-white/70 md:text-base">
              {intro.text}
            </p>
            <div data-intro className="mt-5 flex flex-wrap items-center justify-center gap-5">
              <Link
                href={intro.cta.href}
                className="group inline-flex items-center gap-4 rounded-full bg-[#f6f1e7] py-2 pl-6 pr-2 text-sm font-medium text-ink transition-colors duration-300 hover:bg-gold-light"
              >
                {intro.cta.label}
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[#f6f1e7] transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white/70 underline-offset-4 transition-colors hover:text-gold-light hover:underline"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* The triptych */}
        <div className="relative mt-6 flex min-h-[220px] flex-1 items-end gap-3 sm:gap-5 md:mt-[clamp(1.5rem,4svh,3rem)] md:gap-8">
          {slides.map((s, i) => {
            const center = i === middle;
            return (
              <Link
                key={s.title}
                href={s.cta.href}
                aria-label={`${s.title}: ${s.count} works`}
                className={`group relative flex h-full min-h-0 flex-col justify-end ${center ? "flex-[1.25]" : "flex-1"}`}
              >
                <div
                  data-arch
                  className={`relative min-h-0 w-full overflow-hidden [border-top-left-radius:50%_32%] [border-top-right-radius:50%_32%] bg-ink ring-1 ring-white/10 transition-shadow duration-500 group-hover:ring-gold-light/50 group-hover:shadow-[0_0_60px_-10px_rgba(252,198,124,0.45)] ${
                    center ? "h-full" : "h-[82%]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    data-arch-img
                    src={s.images[0]}
                    alt=""
                    fetchPriority={center ? "high" : "auto"}
                    className="absolute inset-0 h-full w-full object-cover object-[50%_25%] transition-[filter] duration-700 [filter:brightness(0.78)_saturate(0.9)] group-hover:[filter:brightness(1)_saturate(1.05)]"
                    style={{ transform: "scale(1.05)" }}
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <div data-label data-intro className="absolute inset-x-0 bottom-0 flex flex-col items-center p-3 text-center sm:p-5 md:p-7">
                    <span className="font-mono text-[10px] text-gold-light md:text-[11px]">{pad(i + 1)}</span>
                    <span className="mt-1 font-display text-[15px] leading-tight sm:text-xl md:text-[clamp(1.4rem,2.2vw,2.25rem)]">{s.title}</span>
                    <span className="mt-2 hidden items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-white/65 sm:flex">
                      {s.count} works
                      <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
          {/* The ledge the frames stand on */}
          <span data-floor aria-hidden className="absolute -inset-x-6 bottom-0 h-px origin-center bg-gradient-to-r from-transparent via-gold-light/50 to-transparent md:-inset-x-12" />
        </div>
      </div>
    </section>
  );
}
