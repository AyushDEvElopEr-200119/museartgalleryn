"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight, ChevronDown } from "./icons";
import { getLenis } from "./SmoothScroll";
import type { Slide } from "./hero/types";

gsap.registerPlugin(useGSAP);

export type HeroSlide = Slide & { thumbs: string[]; count: number };
export type HeroIntro = { eyebrow: string; title: string[]; text: string; cta: { label: string; href: string } };

const REDUCED = "(prefers-reduced-motion: reduce)";
const pad = (n: number) => String(n).padStart(2, "0");
const GOLD = "#c08f3a";
const NAVY = "#16213b";
/** Where "Watch Story" leads until the gallery has a film of its own. */
const STORY_HREF = "/about";

/**
 * Home hero, light theme. At the left the headline, intro, actions and an
 * index of the three lines of business; at the right a large painting that
 * starts under the menu, its top-left cut in a sweeping arch traced by a thin
 * gold line and its lower-left corner rounded, bleeding off the right and
 * bottom edges. A navy corner sits behind the header's enquiry button. A
 * frosted caption card names the current collection. The index advances on
 * its own (a progress line under the active row shows the time left), pauses
 * while hovered, and switches the painting on hover or click. Each slide may
 * give a `focus` object-position so a crop keeps its subject (a sitter's head)
 * in frame; below `lg` the card sits under the painting so it never covers it.
 */
export default function HeroSlider({ intro, slides }: { intro: HeroIntro; slides: HeroSlide[]; whatsapp: string }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const next = () => setActive((a) => (a + 1) % slides.length);
  const prev = () => setActive((a) => (a - 1 + slides.length) % slides.length);

  useGSAP(
    () => {
      if (window.matchMedia(REDUCED).matches) {
        gsap.set("[data-intro]", { autoAlpha: 1 });
        return;
      }
      const q = gsap.utils.selector(root.current!);
      gsap
        .timeline({ defaults: { ease: "power3.out" }, delay: 0.1 })
        .fromTo(q("[data-stage]"), { clipPath: "inset(8% 0% 8% 12% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", clearProps: "clipPath", duration: 1.5, ease: "power4.inOut" }, 0)
        .fromTo(q("[data-stage-img]"), { scale: 1.2 }, { scale: 1, clearProps: "scale", duration: 2.2, ease: "expo.out" }, 0)
        .fromTo(q("[data-arch]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1)
        .fromTo(q("[data-eyebrow]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.2)
        .fromTo(q("[data-char]"), { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: 0.022, ease: "power4.out" }, 0.25)
        .fromTo(q("[data-dot]"), { scale: 0 }, { scale: 1, duration: 0.8, ease: "back.out(3)" }, 1)
        .fromTo(q("[data-side]"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.7)
        .fromTo(q("[data-row]"), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.7, stagger: 0.09 }, 0.9)
        .fromTo(q("[data-caption]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.1);
    },
    { scope: root },
  );

  const scrollOn = () => {
    const target = root.current?.nextElementSibling as HTMLElement | null;
    if (!target) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: "smooth" });
  };

  const lastLine = intro.title.length - 1;
  const current = slides[active];

  return (
    <section
      ref={root}
      aria-label="Muse Gallerie"
      className="relative isolate overflow-hidden bg-[#f7f0e6] lg:h-svh lg:min-h-[700px]"
      style={{ color: NAVY }}
    >
      {/* The shape the painting is cut to, in the painting's own box (0–1):
          a sweeping arch at the top left and a rounded lower-left corner. */}
      <svg aria-hidden width="0" height="0" className="absolute">
        <clipPath id="hero-arch" clipPathUnits="objectBoundingBox">
          <path d="M0.25,0 H1 V1 H0.16 C0.06,1 0,0.95 0,0.86 V0.52 C0,0.23 0.1,0.015 0.25,0 Z" />
        </clipPath>
      </svg>

      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-1/4 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(252,210,150,0.35),transparent_65%)]" />
      </div>
      <div aria-hidden className="hero-grain pointer-events-none absolute inset-0 -z-10" />

      <div className="relative h-full lg:grid lg:grid-cols-[minmax(0,43fr)_minmax(0,57fr)]">
        {/* Words and index */}
        <div className="relative flex min-h-0 flex-col justify-between gap-10 px-6 pb-8 pt-28 sm:px-8 md:pt-32 lg:pb-[clamp(1.5rem,5svh,3.5rem)] lg:pl-[clamp(1.5rem,5vw,5.5rem)] lg:pr-10 lg:pt-[clamp(7rem,17svh,10rem)]">
          <FortSketch className="pointer-events-none absolute right-[2%] top-[52%] -z-10 hidden w-[clamp(160px,15vw,240px)] lg:block" />
          <div>
            <p data-eyebrow data-intro className="flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.32em] opacity-75 sm:text-[11px] sm:tracking-[0.36em]">
              <span className="h-px w-10 bg-current opacity-50" />
              {intro.eyebrow}
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.9rem,min(6.4vw,10.5svh),7rem)] font-normal leading-[0.92] tracking-[-0.02em]">
              {intro.title.map((line, l) => {
                const words = line.split(" ");
                return (
                  <span key={line} className="block overflow-hidden pb-[0.08em]">
                    {words.map((word, w) => (
                      <span key={w} className={`inline-block ${l === lastLine && w === words.length - 1 ? "italic" : ""}`} style={l === lastLine && w === words.length - 1 ? { color: GOLD } : undefined}>
                        {[...word].map((ch, c) => (
                          <span key={c} data-char className="inline-block">
                            {ch}
                          </span>
                        ))}
                        {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
                      </span>
                    ))}
                    {l === lastLine && <span data-dot aria-hidden className="ml-[0.05em] inline-block h-[0.12em] w-[0.12em] rounded-full" style={{ background: GOLD }} />}
                  </span>
                );
              })}
            </h1>
            <p data-side data-intro className="mt-6 max-w-[30rem] text-[15px] leading-relaxed text-[#16213b]/70 md:text-[17px]">
              {intro.text}
            </p>
            <div data-side data-intro className="mt-8 flex flex-wrap items-center gap-8">
              <Link
                href={intro.cta.href}
                className="group inline-flex items-center gap-5 rounded-full py-2.5 pl-7 pr-2.5 text-[15px] font-semibold text-white shadow-[0_16px_32px_-16px_rgba(22,33,59,0.7)] transition-colors duration-300 hover:bg-accent"
                style={{ background: NAVY }}
              >
                {intro.cta.label}
                <span className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform duration-500 group-hover:rotate-45" style={{ background: GOLD }}>
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
              <Link href={STORY_HREF} className="group inline-flex items-center gap-3 text-sm font-medium transition-colors hover:text-accent">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-current/30 transition-colors group-hover:border-accent">
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-3.5 w-3.5" fill="currentColor" aria-hidden>
                    <path d="M7 4.5v15l12-7.5z" />
                  </svg>
                </span>
                Watch Story
              </Link>
            </div>
          </div>

          {/* Index of the three lines of business (desktop) */}
          <ol className="hidden max-w-[36rem] lg:block" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {slides.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.title} data-row data-intro className={`relative ${i < slides.length - 1 ? "border-b border-[#16213b]/12" : ""}`}>
                  <span aria-hidden className={`absolute inset-y-1 -left-5 w-[3px] rounded-full transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`} style={{ background: GOLD }} />
                  <Link
                    href={s.cta.href}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group flex items-center gap-6 py-[clamp(0.7rem,2.1svh,1.25rem)]"
                  >
                    <span className="w-5 font-mono text-[12px]" style={{ color: on ? GOLD : "rgba(22,33,59,0.55)" }}>
                      {pad(i + 1)}
                    </span>
                    <span className={`font-display text-[clamp(1.35rem,1.85vw,2rem)] leading-none transition-opacity duration-500 ${on ? "opacity-100" : "opacity-75"}`}>{s.title}</span>
                    <span className="ml-auto flex items-center gap-5 text-[11px] font-medium uppercase tracking-[0.25em] opacity-70">
                      {s.count} works
                    </span>
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500"
                      style={on ? { background: GOLD, borderColor: GOLD, color: "#fff" } : { borderColor: `${GOLD}99`, color: GOLD }}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
                  {on && (
                    <span
                      key={active}
                      aria-hidden
                      onAnimationEnd={next}
                      className="hero-progress absolute -bottom-px left-0 h-px w-full origin-left"
                      style={{ background: GOLD, animationPlayState: paused ? "paused" : "running" }}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Painting */}
        <div className="relative px-3 pb-3 sm:px-4 sm:pb-4 lg:p-0 lg:pt-[clamp(80px,10.5svh,100px)]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="relative lg:h-full">
            {/* Gold line tracing the arch and the rounded corner, just outside them */}
            <svg data-arch data-intro aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible lg:block">
              <path d="M0.16,1.014 C0.05,1.014 -0.014,0.955 -0.014,0.86 V0.52 C-0.014,0.215 0.09,-0.002 0.25,-0.017 C0.29,-0.02 0.33,-0.05 0.36,-0.1" fill="none" stroke={GOLD} strokeOpacity="0.75" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="relative overflow-hidden rounded-[28px] rounded-tl-[96px] lg:h-full lg:rounded-none lg:[clip-path:url(#hero-arch)]">
              <div data-stage className="relative aspect-[4/5] overflow-hidden bg-ink sm:aspect-[16/11] lg:aspect-auto lg:h-full">
                {slides.map((s, i) => {
                  const on = i === active;
                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={s.title}
                      data-stage-img
                      src={s.images[0]}
                      alt={on ? s.title : ""}
                      aria-hidden={!on}
                      fetchPriority={i === 0 ? "high" : "auto"}
                      style={{ objectPosition: s.focus ?? "50% 35%" }}
                      className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ease-out ${
                        on ? "scale-100 opacity-100 duration-[1200ms,7000ms]" : "scale-[1.06] opacity-0 duration-[1200ms,1200ms]"
                      }`}
                    />
                  );
                })}
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
              </div>
            </div>

            {/* Counter and arrows */}
            <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5 rounded-full bg-white/45 p-1.5 shadow-sm backdrop-blur-md sm:right-4 sm:top-4 lg:right-[5%] lg:top-[clamp(3.5rem,8svh,5rem)]">
              <button type="button" onClick={prev} aria-label="Previous collection" className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition-colors hover:bg-[#16213b] hover:text-white">
                <ArrowRight className="h-4 w-4 rotate-180" />
              </button>
              <span className="rounded-full bg-white/60 px-4 py-2 font-mono text-[12px]">
                {pad(active + 1)} / {pad(slides.length)}
              </span>
              <button type="button" onClick={next} aria-label="Next collection" className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition-colors hover:bg-[#16213b] hover:text-white">
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Caption card: under the painting on small screens, over its lower left on large ones */}
            <div
              data-caption
              data-intro
              className="relative z-20 mt-3 lg:absolute lg:bottom-[clamp(4.5rem,10svh,6rem)] lg:left-[2.5%] lg:mt-0 lg:w-[310px]"
            >
              <div className="rounded-2xl border border-white/70 bg-[#f6f3ee]/90 p-2.5 pr-3 shadow-[0_20px_40px_-22px_rgba(22,33,59,0.5)] backdrop-blur-md">
                <div className="grid">
                  {slides.map((s, i) => {
                    const on = i === active;
                    const thumb = s.thumbs[1] ?? s.thumbs[0];
                    return (
                      <Link
                        key={s.title}
                        href={s.cta.href}
                        aria-hidden={!on}
                        aria-label={s.cta.label}
                        tabIndex={on ? 0 : -1}
                        className={`group col-start-1 row-start-1 flex items-center gap-3 transition-all duration-700 ${on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1.5 opacity-0"}`}
                      >
                        {thumb && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={thumb} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.25em] opacity-60">
                            <span className="h-1 w-1 rounded-full" style={{ background: GOLD }} />
                            {pad(i + 1)} · {s.eyebrow}
                          </p>
                          <h2 className="mt-1 truncate font-display text-lg leading-tight">{s.title}</h2>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c08f3a]/50 text-[#c08f3a] transition-colors duration-300 group-hover:border-[#c08f3a] group-hover:bg-[#c08f3a] group-hover:text-white">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
                {/* Dots (below lg the index list is hidden, so these switch collections) */}
                <div className="mt-2.5 flex gap-2 pl-1 lg:hidden">
                  {slides.map((s, i) => (
                    <button
                      key={s.title}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`Show ${s.title}`}
                      className={`relative h-1.5 overflow-hidden rounded-full bg-[#16213b]/20 transition-all duration-500 ${i === active ? "w-10" : "w-3"}`}
                    >
                      {i === active && <span key={active} aria-hidden onAnimationEnd={next} className="hero-progress absolute inset-0 origin-left bg-[#16213b]" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <span className="sr-only" aria-live="polite">
            Showing {current.title}
          </span>
        </div>
      </div>

      {/* Scroll cue */}
      <button
        type="button"
        onClick={scrollOn}
        aria-label="Scroll to the next section"
        className="absolute bottom-[clamp(0.75rem,2svh,1.25rem)] left-1/2 z-30 hidden h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full bg-white shadow-[0_12px_28px_-10px_rgba(22,33,59,0.45)] transition-transform hover:translate-y-0.5 lg:flex"
      >
        <ChevronDown className="h-5 w-5" />
      </button>
    </section>
  );
}

/** A faint pencil-line sketch of a hill fort with palms, behind the actions. */
function FortSketch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" className={className} fill="none" stroke={NAVY} strokeOpacity="0.16" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* hill */}
      <path d="M0 140 C30 128 52 118 78 112 C110 104 150 106 180 114 C205 120 224 130 240 138" />
      <path d="M20 134 C40 128 58 124 70 122 M150 112 C170 116 190 122 210 130" />
      {/* walls and towers */}
      <path d="M70 112 V70 H180 V112" />
      <path d="M70 70 v-5 h7 v5 h7 v-5 h7 v5 h7 v-5 h7 v5 h7 v-5 h7 v5 h7 v-5 h7 v5 h7 v-5 h7 v5 h7 v-5 h7 v5 h7 v-5 h7 v5 h5" />
      <path d="M58 112 V44 H86 V112" />
      <path d="M58 44 v-6 h6 v6 h5 v-6 h6 v6 h5 v-6 h6 v6" />
      <path d="M150 112 V30 H180 V112" />
      <path d="M150 30 v-7 h6 v7 h6 v-7 h6 v7 h6 v-7 h6 v7" />
      <path d="M165 23 V10 M165 10 h9 l-3 3 l3 3 h-9" />
      {/* openings */}
      <path d="M118 112 V96 a7 7 0 0 1 14 0 V112" />
      <path d="M68 60 v-6 M76 60 v-6 M160 50 v-8 M170 50 v-8 M160 80 v-6 M170 80 v-6 M96 86 v-5 M140 86 v-5" />
      <path d="M86 92 H150 M58 80 H86 M150 70 H180" strokeOpacity="0.09" />
      {/* palms */}
      <path d="M26 132 C27 116 28 104 26 92" />
      <path d="M26 92 C18 86 10 88 4 94 M26 92 C30 84 38 82 46 86 M26 92 C22 82 16 78 8 78 M26 92 C32 88 40 92 44 98 M26 92 C28 84 26 78 22 74" />
      <path d="M212 134 C213 120 214 110 212 100" />
      <path d="M212 100 C204 94 196 96 190 102 M212 100 C216 92 224 90 232 94 M212 100 C208 90 202 86 194 86 M212 100 C218 96 226 100 230 106" />
    </svg>
  );
}
