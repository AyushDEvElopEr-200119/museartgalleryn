"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, MessageCircle } from "./icons";
import type { Slide } from "./hero/types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type HeroSlide = Slide & { thumbs: string[]; count: number };

/** Seconds each slide stays up before the next one plays. */
const DURATION = 7;
const REDUCED = "(prefers-reduced-motion: reduce)";
const PAPER = "#f7f3ec";
/** Deep gold that still reads on the light paper. */
const BRONZE = "text-[#8f7430]";
const pad = (n: number) => String(n).padStart(2, "0");

/** The three circles from the logo, drifting behind the artwork. */
const ORBS = [
  { color: "#c8b570", size: "clamp(220px, 30vw, 480px)", left: "62%", top: "4%", opacity: 0.9, depth: 26 },
  { color: "#fcc67c", size: "clamp(130px, 15vw, 260px)", left: "40%", top: "58%", opacity: 0.92, depth: 44 },
  { color: "#b55638", size: "clamp(56px, 6vw, 108px)", left: "47%", top: "12%", opacity: 1, depth: 64 },
];
/** Phones: the same circles, placed around the artwork instead of the page. */
const ORBS_MOBILE = [
  { size: "46vw", left: "60%", top: "-12%" },
  { size: "30vw", left: "-8%", top: "66%" },
  { size: "12vw", left: "4%", top: "-8%" },
];
/** Where each circle sits for each slide (percent of its own size). */
const ORB_POSES = [
  [{ x: 0, y: 0, s: 1 }, { x: 0, y: 0, s: 1 }, { x: 0, y: 0, s: 1 }],
  [{ x: 14, y: 22, s: 0.8 }, { x: 150, y: -10, s: 0.9 }, { x: 320, y: 40, s: 1.2 }],
  [{ x: -38, y: -4, s: 1.05 }, { x: 110, y: 20, s: 0.8 }, { x: 560, y: 380, s: 0.85 }],
];

/**
 * Home hero: each line of business shown through arched windows (after the
 * arches of Omani forts), with the painting's colours glowing behind. Slides change on their own every
 * few seconds (paused while hovered or off screen) or from the tabs below.
 */
export default function HeroSlider({ slides, whatsapp }: { slides: HeroSlide[]; whatsapp: string }) {
  const root = useRef<HTMLElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const section = root.current!;
      const q = gsap.utils.selector(section);
      const all = (name: string) => q<HTMLElement>(`[data-${name}]`);
      const ambient = all("ambient");
      const eyebrows = all("eyebrow-text");
      const titles = all("title");
      const chars = titles.map((t) => Array.from(t.querySelectorAll<HTMLElement>("[data-char]")));
      const copies = all("copy");
      const mains = all("main");
      const seconds = all("second");
      const placards = all("placard");
      const counts = all("badge-count");
      const ring = q<HTMLElement>("[data-badge-ring]")[0];
      const bars = all("bar");
      const orbs = all("orb");
      const counter = q<HTMLElement>("[data-counter]")[0];
      const reduced = window.matchMedia(REDUCED).matches;
      const n = slides.length;

      let current = 0;
      let tl: gsap.core.Timeline | null = null;
      let timer: gsap.core.Tween | null = null;
      let hovered = false;
      let onScreen = true;

      // Park every slide but the first.
      slides.forEach((_, i) => {
        if (i === 0) return;
        gsap.set([ambient[i], eyebrows[i], titles[i], copies[i], mains[i], seconds[i], placards[i], counts[i]], { autoAlpha: 0 });
        gsap.set(chars[i], { yPercent: 115 });
      });
      gsap.set(bars, { scaleX: 0 });

      const syncTimer = () => {
        if (!timer) return;
        if (hovered || !onScreen) timer.pause();
        else timer.resume();
      };
      const startTimer = () => {
        timer?.kill();
        gsap.set(bars, { scaleX: 0 });
        if (reduced) {
          gsap.set(bars[current], { scaleX: 1 });
          return;
        }
        timer = gsap.to(bars[current], { scaleX: 1, duration: DURATION, ease: "none", onComplete: () => go((current + 1) % n) });
        syncTimer();
      };

      const go = (to: number) => {
        if (to === current || to < 0 || to >= n) return;
        tl?.progress(1);
        const from = current;
        current = to;
        setActive(to);
        startTimer();

        tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });

        // Backdrop: a slow crossfade with a gentle push-in.
        tl.to(ambient[from], { autoAlpha: 0, duration: 1.2, ease: "power2.inOut" }, 0).fromTo(
          ambient[to],
          { autoAlpha: 0, scale: 1.18 },
          { autoAlpha: 1, scale: 1, duration: 1.8, ease: "power2.out" },
          0.1,
        );

        // Windows: the old painting slides up out of each arch while the new one
        // rises in behind it, each image drifting against its own movement.
        const swap = (els: HTMLElement[], at: number) => {
          const out = els[from];
          const inn = els[to];
          const outImg = out.querySelector("img");
          const inImg = inn.querySelector("img");
          tl!
            .to(out, { yPercent: -100, duration: 1.2, ease: "power4.inOut" }, at)
            .to(outImg, { yPercent: 55, duration: 1.2, ease: "power4.inOut" }, at)
            .set(out, { autoAlpha: 0, yPercent: 0 }, at + 1.2)
            .set(outImg, { yPercent: 0 }, at + 1.2)
            .fromTo(inn, { autoAlpha: 1, yPercent: 100 }, { yPercent: 0, duration: 1.2, ease: "power4.inOut" }, at)
            .fromTo(inImg, { yPercent: -55, scale: 1.35 }, { yPercent: 0, scale: 1.12, duration: 1.7, ease: "power3.out" }, at);
        };
        swap(mains, 0);
        swap(seconds, 0.14);
        tl.to(placards[from], { autoAlpha: 0, y: -8, duration: 0.3, ease: "power2.in" }, 0)
          .fromTo(placards[to], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 1)
          .to(counts[from], { autoAlpha: 0, scale: 0.6, duration: 0.35, ease: "power2.in" }, 0.1)
          .fromTo(counts[to], { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "back.out(2)" }, 0.6)
          .to(ring, { rotation: `+=${360 / n}`, duration: 1.6, ease: "power3.inOut" }, 0);

        // Words: letters drop out of their line, the new ones rise into it.
        tl.to(chars[from], { yPercent: -115, duration: 0.55, stagger: 0.012, ease: "power3.in" }, 0)
          .set(titles[from], { autoAlpha: 0 })
          .set(titles[to], { autoAlpha: 1 }, 0.5)
          .fromTo(chars[to], { yPercent: 115 }, { yPercent: 0, duration: 1, stagger: 0.028, ease: "power4.out" }, 0.5)
          .to(eyebrows[from], { autoAlpha: 0, y: -8, duration: 0.3 }, 0)
          .fromTo(eyebrows[to], { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.55)
          .to(copies[from], { autoAlpha: 0, y: -14, duration: 0.35, ease: "power2.in" }, 0)
          .fromTo(copies[to], { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.85);

        // Counter rolls; circles glide to this slide's places.
        tl.to(counter, { y: -to * ((counter.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0), duration: 0.9, ease: "power3.inOut" }, 0.2);
        orbs.forEach((orb, k) => {
          const p = ORB_POSES[to % ORB_POSES.length][k];
          tl!.to(orb, { xPercent: p.x, yPercent: p.y, scale: p.s, duration: 2, ease: "expo.inOut" }, 0);
        });

        if (reduced) tl.progress(1);
      };
      goTo.current = go;

      // Opening sequence.
      if (!reduced) {
        gsap
          .timeline({ defaults: { ease: "power3.out" }, delay: 0.15 })
          .from(ambient[0], { autoAlpha: 0, scale: 1.3, duration: 2.2, ease: "power2.out" }, 0)
          .from([...orbs, ...all("orb-m")], { scale: 0, duration: 1.6, stagger: 0.15, ease: "expo.out" }, 0.15)
          .from("[data-arch]", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, ease: "power4.inOut", stagger: 0.2 }, 0.2)
          .from(mains[0].querySelector("img"), { scale: 1.45, duration: 2.2 }, 0.2)
          .from(seconds[0].querySelector("img"), { scale: 1.45, duration: 2.2 }, 0.4)
          .from("[data-arch-line]", { autoAlpha: 0, scale: 0.94, duration: 1.4 }, 0.7)
          .from("[data-badge]", { scale: 0, rotation: -120, duration: 1.2, ease: "back.out(1.6)" }, 1)
          .from(placards[0], { autoAlpha: 0, y: 10, duration: 0.6 }, 1.3)
          .from("[data-eyebrow]", { autoAlpha: 0, y: 14, duration: 0.7 }, 0.45)
          .from(chars[0], { yPercent: 115, duration: 1.1, stagger: 0.035, ease: "power4.out" }, 0.55)
          .from(copies[0], { autoAlpha: 0, y: 22, duration: 0.8 }, 1.05)
          .from("[data-reveal-late]", { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.08 }, 1.2)
          .from("[data-rail-line]", { scaleX: 0, duration: 1.4, ease: "power3.inOut" }, 0.7)
          .from("[data-rail-item]", { autoAlpha: 0, y: 12, duration: 0.6, stagger: 0.08 }, 1.1)
          .add(startTimer, 1.4);

        // The badge turns slowly all the time; the scroll hint repeats.
        gsap.to("[data-badge-spin]", { rotation: 360, duration: 30, ease: "none", repeat: -1 });
        gsap.fromTo("[data-scroll-cue]", { yPercent: -110 }, { yPercent: 210, duration: 1.8, ease: "power2.inOut", repeat: -1, repeatDelay: 0.3 });
      } else {
        startTimer();
      }

      // Leaving the hero: the stage sinks back and the words lift away.
      if (!reduced) {
        const headerHeight = () => document.querySelector("header")?.offsetHeight ?? 0;
        gsap
          .timeline({ scrollTrigger: { trigger: section, start: () => `top ${headerHeight()}`, end: "bottom top", scrub: true } })
          .to('[data-layer="main"]', { yPercent: -6, ease: "none" }, 0)
          .to('[data-layer="line"]', { yPercent: 4, ease: "none" }, 0)
          .to('[data-layer="second"]', { yPercent: -30, ease: "none" }, 0)
          .to('[data-layer="badge"]', { yPercent: -90, ease: "none" }, 0)
          .to("[data-lift]", { yPercent: -30, opacity: 0, ease: "none" }, 0)
          .to("[data-ambient-wrap]", { yPercent: 18, ease: "none" }, 0)
          .to("[data-orbs]", { yPercent: -22, ease: "none" }, 0);
      }

      // Autoplay only while the hero is on screen and not hovered.
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          onScreen = self.isActive;
          syncTimer();
        },
      });
      const stage = q<HTMLElement>("[data-stage]")[0];
      const enter = () => {
        hovered = true;
        syncTimer();
      };
      const leave = () => {
        hovered = false;
        syncTimer();
      };
      stage.addEventListener("pointerenter", enter);
      stage.addEventListener("pointerleave", leave);

      // Pointer depth: each layer of the stage, and each circle, shifts by its own depth.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const layers = [
          ...q<HTMLElement>("[data-depth]").map((el) => ({ el, depth: Number(el.dataset.depth) })),
          ...q<HTMLElement>("[data-orb-drift]").map((el, k) => ({ el, depth: -ORBS[k].depth })),
        ].map(({ el, depth }) => ({
          x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
          depth,
        }));
        const move = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          layers.forEach((l) => {
            l.x(nx * l.depth);
            l.y(ny * l.depth);
          });
        };
        section.addEventListener("pointermove", move);
        return () => section.removeEventListener("pointermove", move);
      });

      return () => {
        timer?.kill();
        stage.removeEventListener("pointerenter", enter);
        stage.removeEventListener("pointerleave", leave);
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="relative isolate flex min-h-[calc(100svh-5rem)] flex-col overflow-hidden text-ink md:min-h-[calc(100svh-7rem)]"
      style={{ background: PAPER }}
    >
      {/* Backdrop: each slide's painting, blurred into a glow. */}
      <div data-ambient-wrap aria-hidden className="absolute inset-0 -z-20">
        {slides.map((s, i) => (
          <div key={s.title} data-ambient data-hero-slide={i} className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.thumbs[0]} alt="" className="h-full w-full scale-125 object-cover opacity-45 blur-3xl saturate-125" />
          </div>
        ))}
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 70% 80% at 72% 45%, transparent 0%, ${PAPER}b3 55%, ${PAPER} 90%)` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f7f3ec] via-[#f7f3ec]/70 to-transparent" />
      </div>

      {/* The logo's circles. */}
      <div data-orbs aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden lg:block">
        {ORBS.map((o) => (
          <div key={o.color} data-orb-drift className="absolute" style={{ left: o.left, top: o.top, width: o.size, height: o.size }}>
            <div data-orb className="h-full w-full rounded-full" style={{ background: o.color, opacity: o.opacity }} />
          </div>
        ))}
      </div>
      <div aria-hidden className="hero-grain pointer-events-none absolute inset-0 -z-10" />

      {/* Side caption */}
      <p
        aria-hidden
        data-reveal-late
        className="absolute right-5 top-1/2 hidden -translate-y-1/2 rotate-180 text-[10px] uppercase tracking-[0.45em] text-ink/40 [writing-mode:vertical-rl] xl:block"
      >
        Muscat · Sultanate of Oman
      </p>

      <h1 className="sr-only">Muse Gallerie: {slides.map((s) => s.title).join(", ")}</h1>

      <div className="relative mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 content-center gap-x-10 px-6 pb-4 pt-8 md:px-12 lg:grid-cols-12 lg:grid-rows-[auto_auto] lg:pt-4">
        {/* Eyebrow + title */}
        <div data-lift className="relative z-10 lg:col-span-5 lg:row-start-1 lg:self-end">
          <div data-eyebrow className="flex items-center gap-4 text-[11px] uppercase tracking-[0.35em] text-[#8f7430]">
            <span className="block h-[1.4em] overflow-hidden font-mono tracking-normal text-accent">
              <span data-counter className="block">
                {slides.map((_, i) => (
                  <span key={i} className="block h-[1.4em] leading-[1.4em]">
                    {pad(i + 1)}
                  </span>
                ))}
              </span>
            </span>
            <span className="h-px w-10 bg-gold/50" />
            <span className="font-mono tracking-normal text-ink/45">{pad(slides.length)}</span>
            <span className="grid">
              {slides.map((s, i) => (
                <span key={s.title} data-eyebrow-text data-hero-slide={i} className="[grid-area:1/1] whitespace-nowrap">
                  {s.eyebrow}
                </span>
              ))}
            </span>
          </div>

          <div aria-hidden className="mt-5 grid font-display text-[clamp(3.1rem,6.6vw,6.75rem)] font-light leading-[0.88] tracking-[-0.015em] text-ink md:mt-7">
            {slides.map((s, i) => {
              const words = s.title.split(" ");
              return (
                <span key={s.title} data-title data-hero-slide={i} className="[grid-area:1/1]">
                  {words.map((word, w) => (
                    <span key={w} className={`block overflow-hidden pb-[0.1em] ${w > 0 || words.length === 1 ? `italic ${BRONZE}` : ""} ${w > 0 ? "pl-[0.6em]" : ""}`}>
                      {[...word].map((ch, c) => (
                        <span key={c} data-char className="inline-block will-change-transform">
                          {ch}
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              );
            })}
          </div>
        </div>

        {/* Arched windows: the paintings slide through fixed arches */}
        <div data-stage className="relative my-8 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:my-0">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 lg:hidden">
            {ORBS_MOBILE.map((o, k) => (
              <div
                key={k}
                data-orb-m
                className="absolute rounded-full"
                style={{ left: o.left, top: o.top, width: o.size, height: o.size, background: ORBS[k].color, opacity: ORBS[k].opacity * 0.85 }}
              />
            ))}
          </div>

          <div className="relative mx-auto h-[46svh] min-h-[330px] w-full max-w-[560px] md:h-[54svh] lg:h-[min(64svh,610px)] lg:max-w-none">
            {/* Gold outline arch, offset behind the main window */}
            <div data-depth="6" data-layer="line" aria-hidden className="absolute right-[1%] top-0 aspect-[4/5] h-[90%]">
              <div data-arch-line className="h-full w-full rounded-t-full border border-[#8f7430]/45" />
            </div>

            {/* Main window */}
            <div data-depth="12" data-layer="main" className="absolute right-[5%] top-[4%] aspect-[4/5] h-[90%]">
              <div data-arch className="relative h-full w-full overflow-hidden rounded-t-full bg-surface shadow-[0_40px_80px_-30px_rgba(70,45,20,0.45)]">
                {slides.map((s, i) => (
                  <div key={s.title} data-main data-hero-slide={i} className="absolute inset-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      data-main-img
                      src={s.images[0]}
                      alt={`${s.title}: ${s.text}`}
                      fetchPriority={i === 0 ? "high" : "auto"}
                      className="h-full w-full scale-[1.12] object-cover will-change-transform"
                    />
                  </div>
                ))}
                <div aria-hidden className="pointer-events-none absolute inset-[10px] rounded-t-full border border-white/55 md:inset-[14px]" />
              </div>
            </div>

            {/* Small window, in front */}
            <div data-depth="24" data-layer="second" aria-hidden className="absolute bottom-0 left-0 aspect-[3/4] h-[50%] md:left-[4%] lg:left-[6%]">
              <div data-arch className="relative h-full w-full overflow-hidden rounded-t-full border-[5px] border-[#f7f3ec] bg-surface shadow-[0_30px_60px_-20px_rgba(70,45,20,0.5)] md:border-[7px]">
                {slides.map((s, i) => (
                  <div key={s.title} data-second data-hero-slide={i} className="absolute inset-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.thumbs[1] ?? s.thumbs[0]} alt="" className="h-full w-full scale-[1.12] object-cover will-change-transform" />
                  </div>
                ))}
              </div>
            </div>

            {/* Turning badge with the number of works */}
            <div data-depth="34" data-layer="badge" className="absolute left-[14%] top-[3%] h-[clamp(88px,9vw,132px)] w-[clamp(88px,9vw,132px)] md:left-[20%] lg:left-[17%]">
              <div data-badge className="relative h-full w-full rounded-full bg-[#fbf8f3] shadow-[0_20px_40px_-18px_rgba(70,45,20,0.45)] ring-1 ring-[#8f7430]/25">
                <div data-badge-spin aria-hidden className="absolute inset-0">
                  <svg data-badge-ring viewBox="0 0 120 120" className="h-full w-full">
                    <defs>
                      <path id="hero-badge-path" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
                    </defs>
                    <text className="fill-ink/70 uppercase" style={{ fontSize: 9, letterSpacing: "0.25em" }}>
                      <textPath href="#hero-badge-path" textLength="280" lengthAdjust="spacing">
                        Muse Gallerie · Inspiring Oman ·
                      </textPath>
                    </text>
                  </svg>
                </div>
                <div className="absolute inset-0 grid place-items-center">
                  {slides.map((s, i) => (
                    <span key={s.title} data-badge-count data-hero-slide={i} className="flex flex-col items-center leading-none [grid-area:1/1]">
                      <span className="font-display text-[clamp(1.5rem,2.4vw,2.2rem)] text-ink">{s.count}</span>
                      <span className="mt-0.5 text-[8px] uppercase tracking-[0.3em] text-[#8f7430]">works</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Caption under the main window */}
            <div className="absolute bottom-0 right-[5%] grid text-right">
              {slides.map((s, i) => (
                <p
                  key={s.title}
                  data-placard
                  data-hero-slide={i}
                  className="flex items-center justify-end gap-3 whitespace-nowrap text-[10px] uppercase tracking-[0.3em] text-ink/55 [grid-area:1/1]"
                >
                  <span className="h-px w-6 bg-[#8f7430]/50" />
                  {s.label}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Copy + actions */}
        <div data-lift className="relative z-10 lg:col-span-5 lg:row-start-2 lg:self-start">
          <div className="mt-2 grid max-w-md md:mt-8">
            {slides.map((s, i) => (
              <div key={s.title} data-copy data-hero-slide={i} className="[grid-area:1/1]" inert={i !== active}>
                <p className="text-[15px] leading-relaxed text-text-secondary md:text-base">{s.text}</p>
                <Link
                  href={s.cta.href}
                  className="group mt-7 inline-flex items-center gap-4 rounded-full bg-ink py-2 pl-6 pr-2 text-sm font-medium text-[#f6f1e7] transition-colors duration-300 hover:bg-accent"
                >
                  {s.cta.label}
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-light text-ink transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>
            ))}
          </div>
          <a
            data-reveal-late
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm text-ink/60 underline-offset-4 transition-colors hover:text-accent hover:underline"
          >
            <MessageCircle className="h-4 w-4" /> Enquire on WhatsApp
          </a>
        </div>
      </div>

      {/* Slide tabs */}
      <div className="relative mx-auto w-full max-w-7xl px-6 pb-5 md:px-12 md:pb-8">
        <div data-rail-line className="h-px w-full origin-left bg-ink/15" />
        <div className="flex items-stretch gap-8">
          <div role="tablist" aria-label="Collections" className="-mt-px grid flex-1 grid-cols-3 gap-4 md:gap-8">
            {slides.map((s, i) => (
              <button
                key={s.title}
                type="button"
                role="tab"
                aria-selected={i === active}
                data-rail-item
                onClick={() => goTo.current(i)}
                className="group relative flex items-center gap-3 pt-4 text-left"
              >
                <span className="absolute inset-x-0 top-0 h-px overflow-hidden">
                  <span data-bar className="block h-full w-full origin-left bg-accent" />
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.thumbs[0]}
                  alt=""
                  className={`hidden h-11 w-11 shrink-0 object-cover transition-all duration-500 md:block ${i === active ? "opacity-100 grayscale-0" : "opacity-40 grayscale group-hover:opacity-70"}`}
                />
                <span className="min-w-0">
                  <span className="block font-mono text-[10px] text-[#8f7430]">{pad(i + 1)}</span>
                  <span className={`block truncate text-xs transition-colors duration-300 md:text-sm ${i === active ? "text-ink" : "text-ink/45 group-hover:text-ink/80"}`}>
                    {s.title}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div data-rail-item aria-hidden className="hidden items-center gap-3 pt-4 text-[10px] uppercase tracking-[0.35em] text-ink/45 md:flex">
            Scroll
            <span className="relative h-10 w-px overflow-hidden bg-ink/15">
              <span data-scroll-cue className="absolute inset-x-0 top-0 h-1/2 bg-accent" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
