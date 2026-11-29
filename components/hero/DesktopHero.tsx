"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Observer } from "gsap/Observer";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "../icons";
import { backdrop, cardStyle, dotSlot, dotTint, isStrip, restPositions } from "./layout";
import type { Slide } from "./types";

gsap.registerPlugin(Observer, ScrollToPlugin, useGSAP);

const DESKTOP = "(min-width: 768px)";
const REDUCED = "(prefers-reduced-motion: reduce)";
/** Wheel events closer together than this belong to the same gesture. */
const QUIET_MS = 200;

const headerHeight = () => document.querySelector("header")?.offsetHeight ?? 0;

type Api = { goTo: (i: number) => void };

export default function DesktopHero({ slides, logo }: { slides: Slide[]; logo: string }) {
  const router = useRouter();
  const root = useRef<HTMLElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const api = useRef<Api>({ goTo: () => {} });
  const current = useRef(0);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);

  useGSAP(
    () => {
      const section = root.current!;
      const q = gsap.utils.selector(section);
      const cards = slides.map((_, i) => q<HTMLElement>(`[data-card="${i}"]`));
      const captions = q<HTMLElement>("[data-caption]");
      const labels = q<HTMLElement>("[data-label]");

      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        let animating = false;
        let gestureLock = false; // one scroll gesture moves one slide
        let needsLayout = false;
        let lastWheel = 0;
        let timeline: gsap.core.Timeline | null = null;
        let stopPageScroll: (() => void) | null = null;
        const rest: { x: number; y: number }[][] = [];

        // Park every card: the current slide at rest, the rest below the frame.
        const layout = () => {
          slides.forEach((_, i) => {
            rest[i] = restPositions(slides, i, cards[i][0]?.offsetWidth ?? 0, cards[i][0]?.parentElement?.clientHeight ?? 0);
            const on = i === current.current;
            cards[i].forEach((card, j) =>
              gsap.set(card, { force3D: true, ...rest[i][j], xPercent: 0, yPercent: on ? 0 : 200, scale: on ? 1 : 0.6, opacity: on ? 1 : 0, rotation: 0 }),
            );
          });
        };

        layout();
        captions.forEach((el, i) => gsap.set(el, { opacity: i === current.current ? 1 : 0, y: i === current.current ? 0 : 20 }));
        labels.forEach((el, i) => gsap.set(el, { opacity: i === current.current ? 1 : 0, y: i === current.current ? 0 : 14 }));
        const raf = requestAnimationFrame(() => setReady(true));

        const goTo = (to: number) => {
          const from = current.current;
          if (animating || to === from || to < 0 || to >= slides.length) return;
          animating = true;
          current.current = to;
          setActive(to);

          const tl = gsap.timeline({
            onComplete: () => {
              animating = false;
              if (performance.now() - lastWheel >= QUIET_MS) gestureLock = false;
              if (needsLayout) {
                needsLayout = false;
                layout();
              }
            },
          });
          timeline = tl;

          // Outgoing: strips lift straight up; pairs fly apart to the top corners.
          cards[from].forEach((card, j) => {
            if (isStrip(slides[from])) tl.to(card, { yPercent: -200, opacity: 0, duration: 0.7, ease: "power2.in" }, 0.05 * j);
            else tl.to(card, { xPercent: j === 0 ? -160 : 160, yPercent: -130, scale: 0.65, opacity: 0, duration: 1, ease: "power2.in" }, 0.07 * j);
          });

          // Incoming: strips drop in from above; pairs rise from the bottom corners.
          const drop = isStrip(slides[to]);
          cards[to].forEach((card, j) => {
            const at = 0.28 + 0.08 * j;
            const start = drop ? { xPercent: 0, yPercent: -220, scale: 0.88 } : { xPercent: j === 0 ? -160 : 160, yPercent: 140, scale: 0.65 };
            gsap.set(card, { ...rest[to][j], ...start, opacity: 0 });
            tl.to(card, { opacity: 1, duration: drop ? 0.25 : 0.28 }, at);
            tl.to(card, { xPercent: 0, yPercent: 0, scale: 1, duration: drop ? 1.05 : 1.2, ease: "power3.out" }, at);
          });

          tl.to(captions[from], { opacity: 0, y: -18, duration: 0.25 }, 0.04);
          gsap.set(captions[to], { opacity: 0, y: 20 });
          tl.to(captions[to], { opacity: 1, y: 0, duration: 0.42 }, 0.52);
          tl.to(labels[from], { opacity: 0, y: -14, duration: 0.25 }, 0.06);
          gsap.set(labels[to], { opacity: 0, y: 14 });
          tl.to(labels[to], { opacity: 1, y: 0, duration: 0.42 }, 0.6);

          if (window.matchMedia(REDUCED).matches) tl.progress(1);
        };
        api.current = { goTo };

        // Eased page scroll that swallows wheel input until the gesture has ended.
        const scrollPage = (y: number) => {
          if (stopPageScroll) return;
          const html = document.documentElement;
          const previous = html.style.scrollBehavior;
          html.style.scrollBehavior = "auto";
          let last = performance.now();
          let timer = 0;
          const swallow = (e: Event) => {
            last = performance.now();
            if (e.cancelable) e.preventDefault();
            e.stopPropagation();
          };
          const release = () => {
            window.clearTimeout(timer);
            window.removeEventListener("wheel", swallow, true);
            window.removeEventListener("touchmove", swallow, true);
            html.style.scrollBehavior = previous;
            stopPageScroll = null;
          };
          const settle = () => {
            const wait = QUIET_MS - (performance.now() - last);
            if (wait > 0) {
              timer = window.setTimeout(settle, wait);
              return;
            }
            release();
            gestureLock = false;
          };
          window.addEventListener("wheel", swallow, { passive: false, capture: true });
          window.addEventListener("touchmove", swallow, { passive: false, capture: true });
          const tween = gsap.to(window, {
            scrollTo: { y, autoKill: false },
            duration: window.matchMedia(REDUCED).matches ? 0 : 1.1,
            ease: "power3.inOut",
            onComplete: settle,
          });
          stopPageScroll = () => {
            tween.kill();
            release();
          };
        };

        // Scroll positions that show the hero, or the content right after it.
        const edges = () => {
          const rect = section.getBoundingClientRect();
          const offset = window.scrollY - headerHeight();
          return { hero: rect.top + offset, after: rect.bottom + offset };
        };

        const step = (direction: 1 | -1) => {
          if (animating || gestureLock || stopPageScroll) return;
          const from = current.current;
          if (direction === 1 && from === slides.length - 1) {
            gestureLock = true;
            scrollPage(edges().after);
          } else if (!(direction === -1 && from === 0)) {
            gestureLock = true;
            goTo(from + direction);
          }
        };

        // A finger moving up scrolls forward, the opposite of a wheel's sign.
        const direction = (self: Observer, sign: 1 | -1) => (self.event.type.startsWith("wheel") ? sign : (-sign as 1 | -1));
        const observer = Observer.create({
          target: section,
          type: "wheel,touch",
          onChange: () => {
            lastWheel = performance.now();
          },
          onStop: () => {
            if (!animating) gestureLock = false;
          },
          onStopDelay: QUIET_MS / 1000,
          onDown: (self) => step(direction(self, 1)),
          onUp: (self) => step(direction(self, -1)),
          tolerance: window.matchMedia(REDUCED).matches ? 200 : 80,
          preventDefault: true,
        });

        // While the hero is half scrolled away, finish the move in the scroll direction.
        const snapPartial = (dir: 1 | -1) => {
          if (stopPageScroll) return false;
          const rect = section.getBoundingClientRect();
          const top = rect.top - headerHeight();
          const bottom = rect.bottom - headerHeight();
          if (top > -2) return false;
          if (dir === -1 && bottom >= -2) {
            gestureLock = true;
            scrollPage(edges().hero);
            return true;
          }
          if (dir === 1 && bottom > 2) {
            scrollPage(edges().after);
            return true;
          }
          return false;
        };
        const block = (e: Event) => {
          if (e.cancelable) e.preventDefault();
          e.stopPropagation();
        };
        const onWheel = (e: WheelEvent) => {
          if (e.deltaY !== 0 && snapPartial(e.deltaY < 0 ? -1 : 1)) block(e);
        };
        let touchY = 0;
        const onTouchStart = (e: TouchEvent) => {
          touchY = e.touches[0].clientY;
        };
        const onTouchMove = (e: TouchEvent) => {
          const moved = touchY - e.touches[0].clientY;
          if (Math.abs(moved) >= 10 && snapPartial(moved < 0 ? -1 : 1)) block(e);
        };

        let resizeFrame = 0;
        const onResize = () => {
          cancelAnimationFrame(resizeFrame);
          resizeFrame = requestAnimationFrame(() => {
            if (animating) needsLayout = true;
            else layout();
          });
        };

        // "View" cursor that trails the pointer.
        const onMouseMove = (e: MouseEvent) => {
          const rect = section.getBoundingClientRect();
          if (cursor.current) cursor.current.style.transform = `translate3d(${e.clientX - rect.left}px, ${e.clientY - rect.top}px, 0) translate(-50%, -50%)`;
        };

        window.addEventListener("wheel", onWheel, { passive: false, capture: true });
        window.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
        window.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
        window.addEventListener("resize", onResize);
        section.addEventListener("mousemove", onMouseMove, { passive: true });

        return () => {
          cancelAnimationFrame(raf);
          cancelAnimationFrame(resizeFrame);
          observer.kill();
          timeline?.kill();
          stopPageScroll?.();
          window.removeEventListener("wheel", onWheel, true);
          window.removeEventListener("touchstart", onTouchStart, true);
          window.removeEventListener("touchmove", onTouchMove, true);
          window.removeEventListener("resize", onResize);
          section.removeEventListener("mousemove", onMouseMove);
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [slides] },
  );

  // Decode every image up front so later slides animate in without popping.
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => {
      root.current?.querySelectorAll("img").forEach((img) => {
        img.loading = "eager";
        img.decode().catch(() => {});
      });
    }, 1200);
    return () => window.clearTimeout(t);
  }, [ready]);

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      className="relative mx-auto h-[calc(100vh-7rem-1px)] max-w-[2500px] cursor-none select-none overflow-hidden bg-[#111]"
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("a, button")) router.push(slides[current.current].cta.href);
      }}
    >
      <div
        ref={cursor}
        aria-hidden
        className={`pointer-events-none absolute left-0 top-0 z-50 will-change-transform transition-opacity duration-200 ${ready ? "opacity-100" : "opacity-0"}`}
        style={{ transform: "translate(-100px, -100px)" }}
      >
        <div className="absolute -inset-6 animate-ping rounded-full border-2 border-ink opacity-20 [animation-duration:2s]" />
        <div className="relative flex h-16 w-16 flex-col items-center justify-center gap-0.5 rounded-full border-2 border-ink bg-white/95 text-ink shadow-2xl">
          <ArrowUpRight className="h-5 w-5" />
          <span className="text-[9px] font-bold uppercase tracking-wider">View</span>
          <div className="absolute inset-0 animate-spin rounded-full [animation-duration:3s] [background:conic-gradient(from_0deg,transparent_0%,#1a161440_50%,transparent_100%)]" />
        </div>
        <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-8 -translate-y-8 rounded-full bg-ink opacity-40" />
        <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-11 -translate-y-11 rounded-full bg-ink opacity-25" />
      </div>

      {/* loader, hidden without JavaScript so the page stays readable */}
      <div
        aria-hidden
        className={`absolute inset-0 z-[60] hidden items-center justify-center bg-black transition-opacity duration-700 [.js_&]:flex ${ready ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" className="w-40 animate-pulse" />
      </div>

      {slides.map((_, i) => {
        const images = backdrop(slides, i);
        return (
          <div key={i} aria-hidden className={`absolute inset-0 transition-opacity duration-700 ${i === active ? "opacity-100" : "opacity-0"}`}>
            <div className="flex h-full">
              {images.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" loading="lazy" className="h-full min-w-0 flex-1 object-cover" />
              ))}
            </div>
            <div className="absolute inset-0 bg-black/75" />
          </div>
        );
      })}

      {/* The stage stops above the caption, so resting cards never sit behind the text. */}
      <div className="absolute inset-x-0 bottom-44 top-0 z-[1] [container-type:size] [@media(max-height:480px)]:bottom-28">
        {slides.map((s, i) =>
          s.images.map((src, j) => (
            <div
              key={`${i}-${src}`}
              data-card={i}
              className={`absolute inset-0 m-auto overflow-hidden shadow-2xl ${isStrip(s) ? "rounded-xl" : "rounded-2xl"} ${i === 0 ? "" : "opacity-0"}`}
              style={cardStyle(slides, i, j)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover" />
            </div>
          )),
        )}
      </div>

      <div aria-hidden className="absolute bottom-10 left-12 z-30 origin-bottom-left -rotate-90">
        <span className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#c8c2bc]">Welcome</span>
      </div>

      {["left-12", "right-12"].map((side) => (
        <div key={side} className={`absolute top-1/2 z-30 w-3.5 -translate-y-1/2 ${side}`} style={{ height: (slides.length - 1) * 24 + 14 }}>
          {slides.map((_, dot) => {
            const slot = dotSlot(slides.length, active, dot);
            const on = slot === active;
            const color = dotTint(active, on ? active : dot);
            return (
              // The button under a slot always opens that slot's slide, even after dots swap places.
              <button
                key={dot}
                type="button"
                onClick={() => api.current.goTo(slot)}
                aria-label={`Show slide ${slot + 1}: ${slides[slot].title}`}
                aria-current={on}
                className="absolute left-1/2 -translate-x-1/2 cursor-pointer rounded-full [transition:top_.5s_cubic-bezier(.22,1,.36,1),background-color_.4s,width_.3s,height_.3s,opacity_.3s]"
                style={{
                  top: 24 * slot + (on ? 0 : 2),
                  width: on ? 14 : 10,
                  height: on ? 14 : 10,
                  backgroundColor: color,
                  opacity: on ? 1 : 0.4,
                  boxShadow: on ? `0 0 10px ${color}40` : "none",
                }}
              />
            );
          })}
        </div>
      ))}

      {slides.map((s, i) => {
        const Heading = i === 0 ? "h1" : "h2";
        return (
          <div
            key={i}
            data-caption
            aria-hidden={i !== active}
            className={`pointer-events-none absolute bottom-8 left-24 right-24 z-30 ${i === 0 ? "" : "opacity-0"}`}
          >
            <span className="text-[11px] uppercase tracking-[0.2em] text-accent">{s.eyebrow}</span>
            <Heading className="mt-2 text-3xl font-semibold tracking-wide text-white">{s.title}</Heading>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#e8e2dc] [@media(max-height:480px)]:hidden">{s.text}</p>
            <Link
              href={s.cta.href}
              tabIndex={i === active ? 0 : -1}
              className="pointer-events-auto sr-only rounded-full bg-white text-sm text-ink focus:not-sr-only focus:mt-3 focus:inline-block focus:px-5 focus:py-2"
            >
              {s.cta.label}
            </Link>
          </div>
        );
      })}

      {slides.map((s, i) => (
        <div key={i} data-label aria-hidden className={`absolute bottom-10 right-12 z-30 ${i === 0 ? "" : "opacity-0"}`}>
          {/* rotated on the child so GSAP's y tween on the wrapper stays vertical */}
          <span className="block origin-bottom-right rotate-90 whitespace-nowrap text-[10px] tracking-[0.2em] text-[#e8e2dc]">{s.label}</span>
        </div>
      ))}
    </section>
  );
}
