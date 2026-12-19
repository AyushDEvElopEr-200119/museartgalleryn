"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight, MessageCircle } from "./icons";
import type { Slide } from "./hero/types";

gsap.registerPlugin(useGSAP);

export type HeroSlide = Slide & { thumbs: string[]; count: number };
export type HeroIntro = { eyebrow: string; title: string[]; text: string; cta: { label: string; href: string } };

const REDUCED = "(prefers-reduced-motion: reduce)";
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Home hero, light theme. The screen is split edge to edge with only a thin
 * margin around it: at the left the headline, intro and an index of the three
 * lines of business; at the right a large framed showcase that crossfades
 * between them. The index advances on its own (a progress line under the
 * active row shows the time left), pauses while hovered, and switches the
 * showcase on hover or click.
 */
export default function HeroSlider({ intro, slides, whatsapp }: { intro: HeroIntro; slides: HeroSlide[]; whatsapp: string }) {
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
        .fromTo(q("[data-stage]"), { clipPath: "inset(6% 6% 6% 6% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", clearProps: "clipPath", duration: 1.5, ease: "power4.inOut" }, 0)
        .fromTo(q("[data-stage-img]"), { scale: 1.25 }, { scale: 1, clearProps: "scale", duration: 2.2, ease: "expo.out" }, 0)
        .fromTo(q("[data-eyebrow]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.2)
        .fromTo(q("[data-char]"), { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: 0.022, ease: "power4.out" }, 0.25)
        .fromTo(q("[data-dot]"), { scale: 0 }, { scale: 1, duration: 0.8, ease: "back.out(3)" }, 1)
        .fromTo(q("[data-side]"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.7)
        .fromTo(q("[data-row]"), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.7, stagger: 0.09 }, 0.9)
        .fromTo(q("[data-caption]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.1);
    },
    { scope: root },
  );

  const lastLine = intro.title.length - 1;
  const current = slides[active];

  return (
    <section
      ref={root}
      aria-label="Muse Gallerie"
      className="relative isolate overflow-hidden bg-[#f4efe6] text-ink lg:h-svh lg:min-h-[660px]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-1/3 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(252,198,124,0.35),transparent_65%)]" />
      </div>
      <div aria-hidden className="hero-grain pointer-events-none absolute inset-0 -z-10" />

      <div className="grid h-full gap-4 px-3 pb-3 pt-20 sm:px-4 sm:pb-4 md:pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:px-6 lg:pb-6">
        {/* Words and index */}
        <div className="flex min-h-0 flex-col justify-between gap-8 px-3 pt-4 sm:px-4 lg:py-[clamp(0.5rem,3svh,2.5rem)] lg:pl-[clamp(1rem,3vw,3.5rem)] lg:pr-2">
          <div>
            <p data-eyebrow data-intro className="flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[#8f7430] sm:text-[11px] sm:tracking-[0.35em]">
              <span className="h-px w-8 bg-[#8f7430]/50" />
              {intro.eyebrow}
            </p>
            <h1 className="mt-5 font-display text-[clamp(3rem,min(6vw,10svh),7rem)] font-light leading-[0.9] tracking-[-0.025em]">
              {intro.title.map((line, l) => {
                const words = line.split(" ");
                return (
                  <span key={line} className="block overflow-hidden pb-[0.08em]">
                    {words.map((word, w) => (
                      <span key={w} className={`inline-block ${l === lastLine && w === words.length - 1 ? "italic text-[#a8862f]" : ""}`}>
                        {[...word].map((ch, c) => (
                          <span key={c} data-char className="inline-block">
                            {ch}
                          </span>
                        ))}
                        {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
                      </span>
                    ))}
                    {l === lastLine && <span data-dot aria-hidden className="ml-[0.08em] inline-block h-[0.14em] w-[0.14em] rounded-full bg-accent" />}
                  </span>
                );
              })}
            </h1>
            <p data-side data-intro className="mt-5 max-w-md text-[15px] leading-relaxed text-text-secondary md:text-base">
              {intro.text}
            </p>
            <div data-side data-intro className="mt-7 flex flex-wrap items-center gap-5">
              <Link
                href={intro.cta.href}
                className="group inline-flex items-center gap-4 rounded-full bg-ink py-2 pl-6 pr-2 text-sm font-medium text-[#f6f1e7] transition-colors duration-300 hover:bg-accent"
              >
                {intro.cta.label}
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-light text-ink transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-text-secondary underline-offset-4 transition-colors hover:text-accent hover:underline"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </div>

          {/* Index of the three lines of business (desktop) */}
          <ol className="hidden border-t border-ink/10 lg:block" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {slides.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.title} data-row data-intro className="relative border-b border-ink/10">
                  <Link
                    href={s.cta.href}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group flex items-center gap-5 py-[clamp(0.6rem,1.6svh,1rem)]"
                  >
                    <span className={`font-mono text-[11px] transition-colors ${on ? "text-accent" : "text-text-muted"}`}>{pad(i + 1)}</span>
                    <span className={`font-display text-[clamp(1.35rem,2vw,2rem)] leading-none transition-all duration-500 ${on ? "translate-x-1 text-ink" : "text-ink/45"}`}>{s.title}</span>
                    <span className={`ml-auto flex items-center gap-3 text-[10px] uppercase tracking-[0.25em] transition-colors ${on ? "text-ink/70" : "text-text-muted"}`}>
                      {s.count} works
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-500 ${on ? "border-ink bg-ink text-[#f6f1e7]" : "border-ink/15"}`}>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </span>
                  </Link>
                  {on && (
                    <span
                      key={active}
                      aria-hidden
                      onAnimationEnd={next}
                      className="hero-progress absolute -bottom-px left-0 h-px w-full origin-left bg-accent"
                      style={{ animationPlayState: paused ? "paused" : "running" }}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Showcase */}
        <div
          data-stage
          className="relative h-[62svh] min-h-[420px] overflow-hidden rounded-[22px] bg-ink lg:h-auto lg:min-h-0 lg:rounded-[28px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {slides.map((s, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={s.title}
              data-stage-img
              src={s.images[0]}
              alt=""
              fetchPriority={i === 0 ? "high" : "auto"}
              className={`absolute inset-0 h-full w-full object-cover object-[50%_30%] transition-[opacity,transform] ease-out ${
                i === active ? "scale-100 opacity-100 duration-[1200ms,7000ms]" : "scale-[1.08] opacity-0 duration-[1200ms,1200ms]"
              }`}
            />
          ))}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/10" />

          {/* Counter and arrows */}
          <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-5 sm:top-5">
            <span className="rounded-full bg-white/85 px-3 py-1.5 font-mono text-[11px] text-ink backdrop-blur-md">
              {pad(active + 1)} / {pad(slides.length)}
            </span>
            <button type="button" onClick={prev} aria-label="Previous collection" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-ink backdrop-blur-md transition-colors hover:bg-white">
              <ArrowRight className="h-4 w-4 rotate-180" />
            </button>
            <button type="button" onClick={next} aria-label="Next collection" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-ink backdrop-blur-md transition-colors hover:bg-white">
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Caption card */}
          <div data-caption data-intro className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[min(420px,calc(100%-2.5rem))]">
            <div className="rounded-2xl bg-[#fbf8f3]/92 p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-6">
              <div className="grid">
                {slides.map((s, i) => (
                  <div
                    key={s.title}
                    aria-hidden={i !== active}
                    className={`col-start-1 row-start-1 transition-all duration-700 ${i === active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}
                  >
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#8f7430]">
                      {pad(i + 1)} · {s.eyebrow}
                    </p>
                    <h2 className="mt-2 font-display text-[clamp(1.6rem,2.4vw,2.25rem)] font-light leading-tight text-ink">{s.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{s.text}</p>
                    <Link href={s.cta.href} tabIndex={i === active ? 0 : -1} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-accent">
                      {s.cta.label} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
              {/* Dots (below lg the index list is hidden, so these switch collections) */}
              <div className="mt-5 flex gap-2 lg:hidden">
                {slides.map((s, i) => (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Show ${s.title}`}
                    className={`relative h-1.5 overflow-hidden rounded-full bg-ink/20 transition-all duration-500 ${i === active ? "w-10" : "w-3"}`}
                  >
                    {i === active && <span key={active} aria-hidden onAnimationEnd={next} className="hero-progress absolute inset-0 origin-left bg-ink" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <span className="sr-only" aria-live="polite">
            Showing {current.title}
          </span>
        </div>
      </div>
    </section>
  );
}
