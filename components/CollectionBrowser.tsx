"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import gsap from "gsap";
import type { ArtworkSummary } from "@/lib/data";
import { ArtworkCard } from "./ui";
import { ChevronLeft, ChevronRight, Close, Filters, Search } from "./icons";

const PER_PAGE = 12;
type Cat = { id: string; slug: string; name: string };

/**
 * Artwork grid with search, category, medium, availability and sort filters
 * and paging. Everything runs in the browser on data baked into the page;
 * the current filters are kept in the URL (?q=&category=&medium=&availability=&sort=&page=).
 */
export default function CollectionBrowser({ artworks, categories, title }: { artworks: ArtworkSummary[]; categories?: Cat[]; title?: string }) {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [medium, setMedium] = useState(params.get("medium") ?? "");
  const [availability, setAvailability] = useState(params.get("availability") ?? "");
  const [sort, setSort] = useState(params.get("sort") ?? "default");
  const [page, setPage] = useState(Math.max(1, Number(params.get("page")) || 1));
  const [showFilters, setShowFilters] = useState(Boolean(params.get("medium") || params.get("availability") || params.get("sort")));
  const grid = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const inCategory = useMemo(() => (category ? artworks.filter((a) => a.category === category) : artworks), [artworks, category]);
  const mediums = useMemo(() => [...new Set(inCategory.map((a) => a.medium).filter(Boolean) as string[])].sort(), [inCategory]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    let out = inCategory.filter(
      (a) =>
        (!s || [a.title, a.artistName, a.code, a.medium].some((v) => v?.toLowerCase().includes(s))) &&
        (!medium || a.medium === medium) &&
        (!availability || a.status === availability),
    );
    if (sort === "artist") out = [...out].sort((a, b) => a.artistName.localeCompare(b.artistName) || a.title.localeCompare(b.title));
    if (sort === "code") out = [...out].sort((a, b) => a.code.localeCompare(b.code, "en", { numeric: true }));
    if (sort === "title") out = [...out].sort((a, b) => a.title.localeCompare(b.title, "en", { numeric: true }));
    return out;
  }, [inCategory, q, medium, availability, sort]);

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = list.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  // reset to page 1 when filters change
  useEffect(() => {
    if (first.current) return;
    setPage(1);
  }, [q, category, medium, availability, sort]);

  // keep the URL in step
  useEffect(() => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (category) u.set("category", category);
    if (medium) u.set("medium", medium);
    if (availability) u.set("availability", availability);
    if (sort !== "default") u.set("sort", sort);
    if (current > 1) u.set("page", String(current));
    const qs = u.toString();
    if (qs !== window.location.search.replace(/^\?/, "")) window.history.replaceState(window.history.state, "", qs ? `?${qs}` : window.location.pathname);
  }, [q, category, medium, availability, sort, current]);

  // fade the cards in whenever the visible set changes
  useEffect(() => {
    const cards = grid.current?.children;
    if (cards?.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(cards, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: "power2.out", overwrite: true });
    first.current = false;
  }, [visible]);

  const goTo = (p: number) => {
    setPage(p);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const filtered = Boolean(q || medium || availability || sort !== "default" || category);
  const clear = () => {
    setQ("");
    setCategory("");
    setMedium("");
    setAvailability("");
    setSort("default");
  };
  const select = "w-full rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none sm:w-[170px]";

  return (
    <div ref={top} className="scroll-mt-28">
      <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          {title && <h2 className="text-2xl font-light text-foreground md:text-3xl">{title}</h2>}
          <p className="mt-1 text-sm text-text-muted">
            {list.length} {list.length === 1 ? "piece" : "pieces"}
          </p>
        </div>
        <label className="relative block w-full md:w-80">
          <span className="sr-only">Search artworks</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, medium, or code…"
            className="w-full rounded-md border border-border bg-surface px-10 py-2.5 text-sm placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent" aria-label="Clear search">
              <Close className="h-4 w-4" />
            </button>
          )}
        </label>
      </div>

      {categories && categories.length > 1 && (
        <div className="no-scrollbar -mx-6 mb-5 flex gap-2 overflow-x-auto px-6 md:mx-0 md:px-0">
          {[{ id: "", name: "All" }, ...categories].map((c) => (
            <button
              key={c.id || "all"}
              type="button"
              onClick={() => {
                setCategory(c.id);
                setMedium("");
              }}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs transition-colors ${
                category === c.id ? "bg-accent text-white" : "border border-border bg-background text-text-secondary hover:border-accent hover:text-accent"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setShowFilters((s) => !s)}
          aria-expanded={showFilters}
          className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs transition-colors ${showFilters ? "border-accent text-accent" : "border-border text-text-secondary hover:border-accent hover:text-accent"}`}
        >
          <Filters className="h-3.5 w-3.5" />
          Filters
        </button>
        {filtered && (
          <button type="button" onClick={clear} className="text-xs text-text-muted underline-offset-4 hover:text-accent hover:underline">
            Clear all
          </button>
        )}
      </div>

      <div className={`grid transition-all duration-300 ${showFilters ? "mb-8 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:flex-wrap">
            <label>
              <span className="mb-1 block text-[10px] uppercase tracking-wider text-text-muted">Medium</span>
              <select value={medium} onChange={(e) => setMedium(e.target.value)} className={select}>
                <option value="">All Mediums</option>
                {mediums.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            {/* portfolio sections have nothing that is "available" or "sold" to filter by */}
            <label className={inCategory.some((a) => a.status !== "Portfolio") ? "" : "hidden"}>
              <span className="mb-1 block text-[10px] uppercase tracking-wider text-text-muted">Availability</span>
              <select value={availability} onChange={(e) => setAvailability(e.target.value)} className={select}>
                <option value="">All</option>
                <option value="Available">Available</option>
                <option value="Sold">Sold</option>
              </select>
            </label>
            <label>
              <span className="mb-1 block text-[10px] uppercase tracking-wider text-text-muted">Sort By</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className={select}>
                <option value="default">Default</option>
                <option value="title">Title A–Z</option>
                <option value="code">Code</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {visible.length ? (
        <div ref={grid} className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
          {visible.map((a, i) => (
            <ArtworkCard key={a.code} a={a} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border px-6 py-20 text-center">
          <p className="text-foreground">No artworks match these filters.</p>
          <button type="button" onClick={clear} className="mt-3 text-sm text-accent hover:underline">
            Clear filters
          </button>
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-12 flex items-center justify-center gap-1.5" aria-label="Pages">
          <button
            type="button"
            disabled={current === 1}
            onClick={() => goTo(current - 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-secondary transition-colors hover:border-accent hover:text-accent disabled:opacity-30"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {pageNumbers(current, pages).map((p, i) =>
            p === 0 ? (
              <span key={`gap-${i}`} className="px-1 text-text-muted">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => goTo(p)}
                aria-current={p === current ? "page" : undefined}
                className={`h-9 min-w-9 rounded-full px-3 text-xs transition-colors ${p === current ? "bg-accent text-white" : "text-text-secondary hover:bg-surface hover:text-accent"}`}
              >
                {p}
              </button>
            ),
          )}
          <button
            type="button"
            disabled={current === pages}
            onClick={() => goTo(current + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-secondary transition-colors hover:border-accent hover:text-accent disabled:opacity-30"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}
    </div>
  );
}

/** 1 … 4 5 6 … 20 (0 marks a gap) */
function pageNumbers(current: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...set].sort((a, b) => a - b);
  const out: number[] = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(0);
    out.push(p);
  });
  return out;
}
