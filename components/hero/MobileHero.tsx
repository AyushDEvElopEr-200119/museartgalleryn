"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "../icons";
import type { Slide } from "./types";

/** One artwork at a time, crossfading, with a progress bar per image. */
export default function MobileHero({ slides }: { slides: Slide[] }) {
  // a wide image with a known shape is shown whole, so a group portrait isn't cut off
  const frames = slides.flatMap((slide) => slide.images.map((src, j) => ({ src, slide, whole: (slide.aspects?.[j] ?? 0) > 1 })));
  const [{ index, run }, setFrame] = useState({ index: 0, run: 0 });
  const [captionShown, setCaptionShown] = useState(true);
  const pending = useRef<number | null>(null);
  const touchX = useRef<number | null>(null);
  const { slide } = frames[index];

  // The caption drops out first, then the text and image change together.
  const go = (next: number) => {
    const wrapped = (next + frames.length) % frames.length;
    if (pending.current !== null) window.clearTimeout(pending.current);
    setCaptionShown(false);
    pending.current = window.setTimeout(() => {
      pending.current = null;
      setFrame((f) => ({ index: wrapped, run: f.run + 1 }));
      setCaptionShown(true);
    }, 300);
  };

  useEffect(
    () => () => {
      if (pending.current !== null) window.clearTimeout(pending.current);
    },
    [],
  );

  return (
    <div
      className="relative h-[85svh] w-full overflow-hidden bg-black"
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const moved = touchX.current - e.changedTouches[0].clientX;
        if (moved > 50) go(index + 1);
        else if (moved < -50) go(index - 1);
        touchX.current = null;
      }}
    >
      {frames.map((f, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={f.src}
          src={f.src}
          alt=""
          loading="lazy"
          className={`absolute inset-0 h-full w-full ${f.whole ? "object-contain" : "object-cover"} transition-opacity duration-700 ease-in-out ${i === index ? "z-[1] opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/85 via-black/40 to-black/15" />

      <div
        className={`absolute inset-x-0 bottom-0 z-10 p-6 pb-20 pr-12 [transition:opacity_.3s_ease,translate_.4s_ease] ${captionShown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
      >
        <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-white/50">{slide.eyebrow}</p>
        <h1 className="mb-1.5 text-2xl font-bold leading-tight text-white">{slide.title}</h1>
        <p className="text-sm leading-relaxed text-white/60">{slide.text}</p>
        <Link href={slide.cta.href} className="mt-3 inline-block text-sm text-white underline underline-offset-4">
          {slide.cta.label}
        </Link>
        <div className="mt-6 flex items-center gap-3">
          {[
            { step: -1, label: "Previous", Icon: ChevronLeft },
            { step: 1, label: "Next", Icon: ChevronRight },
          ].map(({ step, label, Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => go(index + step)}
              aria-label={label}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm"
            >
              <Icon className="h-5 w-5" />
            </button>
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 right-6 z-20 flex flex-col gap-2.5">
        {frames.map((f, i) => (
          <button key={f.src} type="button" onClick={() => go(i)} aria-label={`Show image ${i + 1}`} className="relative h-10 w-1 overflow-hidden rounded-full bg-white/20">
            <span
              key={i === index ? `run-${run}` : "idle"}
              className="absolute inset-0 rounded-full bg-white"
              onAnimationEnd={i === index ? () => go(index + 1) : undefined}
              style={i === index ? { animation: "hero-progress 5000ms linear forwards" } : { transform: i < index ? "none" : "translateY(100%)", opacity: 0.5 }}
            />
          </button>
        ))}
      </div>
      <div className="absolute left-6 top-6 z-20 text-sm font-light text-white/50">
        {String(index + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
      </div>
    </div>
  );
}
