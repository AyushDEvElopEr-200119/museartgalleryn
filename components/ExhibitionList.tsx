"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, Calendar, MapPin } from "./icons";

export type ExhibitionItem = { slug: string; title: string; subtitle: string | null; dates: string; status: "current" | "upcoming" | "past"; image: string | null; venue: string | null; description: string | null };

const TABS = [
  { key: "all", label: "All" },
  { key: "current", label: "Current" },
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
] as const;

export default function ExhibitionList({ items }: { items: ExhibitionItem[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const list = tab === "all" ? items : items.filter((e) => e.status === tab);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current?.children.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(ref.current.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power3.out" });
  }, [tab]);
  const tabs = TABS.filter((t) => t.key === "all" || t.key === "past" || items.some((e) => e.status === t.key) || t.key === "current");

  return (
    <div>
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs uppercase tracking-[0.3em] text-text-muted">Browse</span>
          <h2 className="mt-3 text-3xl font-light text-foreground md:text-4xl">All Exhibitions</h2>
        </div>
        <div className="flex gap-2">
          {tabs.map((t) => {
            const n = t.key === "all" ? items.length : items.filter((e) => e.status === t.key).length;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`rounded-full px-4 py-1.5 text-xs transition-colors ${tab === t.key ? "bg-accent text-white" : "border border-border text-text-secondary hover:border-accent hover:text-accent"}`}
              >
                {t.label} ({n})
              </button>
            );
          })}
        </div>
      </div>
      <div ref={ref} className="space-y-6">
        {list.length === 0 && <p className="rounded-2xl border border-dashed border-border px-6 py-16 text-center text-sm text-text-muted">No exhibitions in this list right now.</p>}
        {list.map((e) => (
          <Link
            key={e.slug}
            href={`/exhibition/${e.slug}`}
            className="group grid overflow-hidden rounded-2xl border border-border bg-background transition-all hover:-translate-y-1 hover:shadow-xl md:grid-cols-[340px_1fr]"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-surface-alt md:aspect-auto md:min-h-[230px]">
              {e.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.image} alt={e.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              )}
              <span className="absolute left-4 top-4 rounded-full bg-ink/75 px-3 py-1 text-[10px] uppercase tracking-wider text-white backdrop-blur">{e.status}</span>
            </div>
            <div className="flex flex-col justify-center p-6 md:p-8">
              <p className="flex items-center gap-2 text-xs text-text-muted">
                <Calendar className="h-3.5 w-3.5" /> {e.dates}
              </p>
              <h3 className="mt-2 text-2xl font-light text-foreground group-hover:text-accent">{e.title}</h3>
              {e.subtitle && <p className="mt-1 text-sm italic text-text-secondary">{e.subtitle}</p>}
              {e.venue && (
                <p className="mt-2 flex items-center gap-2 text-xs text-text-muted">
                  <MapPin className="h-3.5 w-3.5" /> {e.venue}
                </p>
              )}
              {e.description && <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-text-secondary">{e.description}</p>}
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs text-accent">
                View Exhibition <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
