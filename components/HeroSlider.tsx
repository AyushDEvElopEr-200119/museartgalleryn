"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "./icons";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type Slide = { eyebrow: string; title: string; text: string; cta: { label: string; href: string }; images: string[] };

/**
 * Home hero. On desktop the section pins and scrolling moves through the
 * slides; on phones it auto-advances. Each change animates the artwork cards
 * and the caption in.
 */
export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);

  // Desktop: pin + scroll-driven slide changes.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top top+=80",
          end: () => `+=${window.innerHeight * (slides.length - 1) * 0.9}`,
          pin: true,
          snap: { snapTo: 1 / (slides.length - 1), duration: { min: 0.2, max: 0.6 }, ease: "power2.inOut" },
          onUpdate: (self) => {
            const next = Math.min(slides.length - 1, Math.round(self.progress * (slides.length - 1)));
            if (next !== indexRef.current) {
              indexRef.current = next;
              setIndex(next);
            }
          },
        });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [slides.length] },
  );

  // Phones: autoplay.
  useEffect(() => {
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    const t = setInterval(() => {
      indexRef.current = (indexRef.current + 1) % slides.length;
      setIndex(indexRef.current);
    }, 5500);
    return () => clearInterval(t);
  }, [slides.length]);

  // Animate the slide that just became active.
  useGSAP(
    () => {
      const slide = root.current?.querySelector<HTMLElement>(`[data-slide="${index}"]`);
      if (!slide) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(slide.querySelectorAll("[data-card]"), { y: 70, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 1, stagger: 0.09 })
        .fromTo(slide.querySelectorAll("[data-line]"), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.07 }, 0.25)
        .fromTo(root.current!.querySelector(`[data-bg="${index}"]`), { scale: 1.12 }, { scale: 1, duration: 1.6, ease: "power2.out" }, 0);
    },
    { scope: root, dependencies: [index] },
  );

  const go = (i: number) => {
    const st = ScrollTrigger.getAll().find((t) => t.trigger === root.current);
    if (st) {
      window.scrollTo({ top: st.start + (st.end - st.start) * (i / (slides.length - 1)), behavior: "smooth" });
    } else {
      indexRef.current = i;
      setIndex(i);
    }
  };

  return (
    <div ref={root} className="relative h-[calc(100svh-4rem)] min-h-[560px] overflow-hidden bg-ink md:h-[calc(100vh-5rem)]">
      {/* blurred backdrops */}
      {slides.map((s, i) => (
        <div key={`bg-${i}`} className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-bg={i} src={s.images[0]} alt="" className="h-full w-full scale-110 object-cover blur-2xl" />
          <div className="absolute inset-0 bg-ink/55" />
        </div>
      ))}

      {slides.map((s, i) => (
        <div
          key={i}
          data-slide={i}
          className={`absolute inset-0 transition-opacity duration-500 ${i === index ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"}`}
          aria-hidden={i !== index}
        >
          {/* artwork cards */}
          <div className="absolute inset-0 flex items-center justify-center gap-4 px-6 pb-40 pt-8 md:gap-8 md:px-24 md:pb-8">
            {s.images.length > 2
              ? s.images.map((src, j) => (
                  <div
                    key={src}
                    data-card
                    className={`relative h-[46%] w-[19%] overflow-hidden rounded-2xl shadow-2xl md:h-[78%] ${j % 2 ? "md:translate-y-6" : "md:-translate-y-4"} ${j > 2 ? "hidden md:block" : ""}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </div>
                ))
              : s.images.map((src, j) => (
                  <div
                    key={src}
                    data-card
                    className={`relative overflow-hidden rounded-2xl shadow-2xl ${j === 0 ? "h-[52%] w-[46%] md:h-[80%] md:w-[34%] md:-translate-y-3" : "hidden h-[76%] w-[32%] md:block md:translate-y-6"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </div>
                ))}
          </div>

          {/* caption */}
          <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent px-6 pb-10 pt-24 md:px-16 md:pb-14">
            <div className="max-w-xl">
              <p data-line className="text-[11px] uppercase tracking-[0.35em] text-amber-300/80">
                {s.eyebrow}
              </p>
              <h1 data-line className="mt-3 text-4xl font-light leading-tight text-white md:text-6xl">
                {s.title}
              </h1>
              <p data-line className="mt-4 max-w-md text-sm leading-relaxed text-white/75 md:text-base">
                {s.text}
              </p>
              <div data-line className="mt-6">
                <Link
                  href={s.cta.href}
                  tabIndex={i === index ? 0 : -1}
                  className="inline-flex items-center gap-2 rounded-full bg-white/90 px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-white"
                >
                  {s.cta.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* slide dots */}
      <div className="absolute right-5 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-3 md:right-8">
        {slides.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1}: ${s.title}`}
            className={`w-2 rounded-full transition-all duration-500 ${i === index ? "h-8 bg-white" : "h-2 bg-white/40 hover:bg-white/70"}`}
          />
        ))}
      </div>
      <div className="absolute bottom-10 right-5 z-20 hidden font-mono text-xs text-white/60 md:right-8 md:block">
        {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
      </div>
    </div>
  );
}
