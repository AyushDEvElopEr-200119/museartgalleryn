"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, MessageCircle } from "../icons";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const pad = (n: number) => String(n).padStart(2, "0");

/** Where each frame hangs on the salon wall, by how many frames there are. */
type Spot = { left: string; top: string; width: string; ratio: string; rot: number; depth: number };
const WALLS: Record<number, Spot[]> = {
  1: [{ left: "12%", top: "6%", width: "76%", ratio: "4/5", rot: -1, depth: 12 }],
  2: [
    { left: "0%", top: "4%", width: "52%", ratio: "3/4", rot: -1.5, depth: 12 },
    { left: "48%", top: "34%", width: "50%", ratio: "4/3", rot: 1.5, depth: 24 },
  ],
  3: [
    { left: "0%", top: "6%", width: "60%", ratio: "4/3", rot: -1.5, depth: 10 },
    { left: "64%", top: "0%", width: "36%", ratio: "3/4", rot: 1.2, depth: 20 },
    { left: "22%", top: "57%", width: "44%", ratio: "4/3", rot: 1, depth: 28 },
  ],
  4: [
    { left: "0%", top: "6%", width: "58%", ratio: "4/3", rot: -1.5, depth: 10 },
    { left: "62%", top: "0%", width: "36%", ratio: "3/4", rot: 1.2, depth: 20 },
    { left: "7%", top: "59%", width: "32%", ratio: "1/1", rot: 1.4, depth: 30 },
    { left: "44%", top: "55%", width: "47%", ratio: "4/3", rot: -1, depth: 16 },
  ],
};

export type Tab = { name: string; href: string; count: number; active: boolean };

/**
 * Top of a collection page: tabs to the other main sections, the title and a
 * few facts beside a "salon wall" of the collection's works, which swing into
 * place like freshly hung frames.
 */
export default function CollectionIntro({
  name,
  description,
  index,
  total,
  stats,
  wall,
  tabs,
  enquire,
}: {
  name: string;
  description: string;
  index: number | null;
  total: number;
  stats: { value: string; label: string }[];
  wall: { src: string; alt: string }[];
  tabs: Tab[];
  enquire: string;
}) {
  const root = useRef<HTMLElement>(null);
  const spots = WALLS[Math.min(wall.length, 4)] ?? [];
  const words = name.split(" ");

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" }, delay: 0.1 })
          .fromTo(q("[data-orb]"), { scale: 0 }, { scale: 1, duration: 1.6, stagger: 0.15, ease: "expo.out" }, 0)
          .fromTo(q("[data-tabs]"), { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.1)
          .fromTo(q("[data-eyebrow]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.3)
          .fromTo(q("[data-char]"), { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: 0.03, ease: "power4.out" }, 0.4)
          .fromTo(q("[data-fade]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.85)
          // Frames drop onto their hooks and swing to rest.
          .fromTo(
            q("[data-frame]"),
            { autoAlpha: 0, y: -70, rotation: (i) => spots[i].rot + (i % 2 ? -9 : 9) },
            { autoAlpha: 1, y: 0, rotation: (i) => spots[i].rot, duration: 1.8, stagger: 0.14, ease: "elastic.out(1, 0.45)" },
            0.35,
          )
          .fromTo(q("[data-wire]"), { scaleY: 0 }, { scaleY: 1, duration: 0.5, stagger: 0.14, ease: "power2.out" }, 0.3);

        // Scrolling away: nearer frames rise faster than the ones behind.
        q<HTMLElement>("[data-depth]").forEach((el) => {
          gsap.to(el, {
            yPercent: -Number(el.dataset.depth) * 1.6,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
          });
        });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(q("[data-tabs], [data-eyebrow], [data-fade], [data-frame]"), { autoAlpha: 1 });
      });

      // Pointer depth on wide screens.
      mm.add("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const layers = q<HTMLElement>("[data-depth]").map((el) => ({
          x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
          depth: Number(el.dataset.depth),
        }));
        const move = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          layers.forEach((l) => {
            l.x(nx * l.depth);
            l.y(ny * l.depth);
          });
        };
        const el = root.current!;
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative isolate overflow-hidden bg-[#f7f3ec] text-ink lg:min-h-[calc(100svh-7rem)]">
      {/* The logo's circles */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div data-depth="-20" className="absolute right-[6%] top-[12%] h-[clamp(240px,32vw,520px)] w-[clamp(240px,32vw,520px)] max-lg:right-[-25%] max-lg:top-auto max-lg:bottom-[8%]">
          <div data-orb className="h-full w-full rounded-full bg-[#c8b570] opacity-80" />
        </div>
        <div data-depth="-34" className="absolute bottom-[10%] left-[44%] h-[clamp(110px,12vw,210px)] w-[clamp(110px,12vw,210px)] max-lg:hidden">
          <div data-orb className="h-full w-full rounded-full bg-[#fcc67c] opacity-90" />
        </div>
        <div data-depth="-50" className="absolute right-[3%] top-[62%] h-[clamp(50px,5vw,90px)] w-[clamp(50px,5vw,90px)] max-lg:hidden">
          <div data-orb className="h-full w-full rounded-full bg-[#b55638]" />
        </div>
      </div>
      <div aria-hidden className="hero-grain pointer-events-none absolute inset-0 -z-10" />

      <div className="mx-auto flex max-w-7xl flex-col px-6 md:px-12 lg:min-h-[calc(100svh-7rem)]">
        {tabs.length > 0 && (
          <nav data-tabs data-intro aria-label="Main sections" className="no-scrollbar -mx-6 flex gap-8 overflow-x-auto border-b border-ink/10 px-6 pt-6 md:mx-0 md:gap-12 md:px-0">
            {tabs.map((t, i) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={t.active ? "page" : undefined}
                className={`group relative flex shrink-0 items-baseline gap-2 pb-4 text-sm transition-colors ${t.active ? "text-ink" : "text-ink/45 hover:text-ink"}`}
              >
                <span className="font-mono text-[10px] text-[#8f7430]">{pad(i + 1)}</span>
                {t.name}
                <sup className="text-[10px] text-ink/40">{t.count}</sup>
                <span
                  className={`absolute inset-x-0 -bottom-px h-[2px] origin-left bg-accent transition-transform duration-500 ${t.active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                />
              </Link>
            ))}
          </nav>
        )}

        <div className="grid flex-1 items-center gap-14 py-12 md:py-16 lg:grid-cols-12 lg:gap-8 lg:py-12">
          {/* Title and facts */}
          <div className="relative z-10 lg:col-span-5">
            <p data-eyebrow data-intro className="flex items-center gap-4 text-[11px] uppercase tracking-[0.35em] text-[#8f7430]">
              Collection
              {index !== null && (
                <>
                  <span className="h-px w-10 bg-[#8f7430]/50" />
                  <span className="font-mono tracking-normal">
                    {pad(index + 1)} / {pad(total)}
                  </span>
                </>
              )}
            </p>
            <h1 className="mt-6 font-display text-[clamp(3rem,6.2vw,6.25rem)] font-light leading-[0.9] tracking-[-0.015em]">
              {words.map((word, w) => (
                <span
                  key={w}
                  className={`block overflow-hidden pb-[0.1em] ${w > 0 || words.length === 1 ? "italic text-[#8f7430]" : ""} ${w > 0 ? "pl-[0.6em]" : ""}`}
                >
                  {[...word].map((ch, c) => (
                    <span key={c} data-char className="inline-block">
                      {ch}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p data-fade data-intro className="mt-6 max-w-md text-[15px] leading-relaxed text-text-secondary md:text-base">
              {description}
            </p>

            <dl data-fade data-intro className="mt-9 grid max-w-md grid-cols-3 border-t border-ink/10 pt-6">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-[10px] uppercase tracking-[0.25em] text-ink/50">{s.label}</dt>
                  <dd className="font-display text-3xl font-light md:text-4xl">{s.value}</dd>
                </div>
              ))}
            </dl>

            <div data-fade data-intro className="mt-9 flex flex-wrap items-center gap-6">
              <a
                href="#works"
                className="group inline-flex items-center gap-4 rounded-full bg-ink py-2 pl-6 pr-2 text-sm font-medium text-[#f6f1e7] transition-colors duration-300 hover:bg-accent"
              >
                Browse the works
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-light text-ink transition-transform duration-500 group-hover:translate-y-0.5">
                  <ArrowDown className="h-4 w-4" />
                </span>
              </a>
              <a
                href={enquire}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-ink/65 underline-offset-4 transition-colors hover:text-accent hover:underline"
              >
                <MessageCircle className="h-4 w-4" /> Enquire on WhatsApp
              </a>
            </div>
          </div>

          {/* Salon wall */}
          <div className="relative lg:col-span-7">
            <div className="relative mx-auto aspect-[10/9] w-full max-w-[620px]">
              {wall.slice(0, 4).map((img, i) => {
                const s = spots[i];
                return (
                  <div key={img.src} data-depth={s.depth} className="absolute" style={{ left: s.left, top: s.top, width: s.width }}>
                    <div data-frame data-intro style={{ transformOrigin: "50% -12%" }}>
                      {/* hanging wire */}
                      <span data-wire aria-hidden className="absolute -top-7 left-1/2 hidden h-7 w-px origin-top bg-ink/25 lg:block" />
                      <span aria-hidden className="absolute -top-8 left-1/2 hidden h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#8f7430] lg:block" />
                      <div className="bg-white p-2 shadow-[0_30px_60px_-25px_rgba(70,45,20,0.45)] ring-1 ring-ink/5 transition-transform duration-500 hover:scale-[1.02] md:p-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.src}
                          alt={i === 0 ? img.alt : ""}
                          fetchPriority={i === 0 ? "high" : "auto"}
                          className="block w-full bg-surface object-cover"
                          style={{ aspectRatio: s.ratio }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
