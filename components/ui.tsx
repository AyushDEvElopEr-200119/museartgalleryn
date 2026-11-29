import Link from "next/link";
import type { ReactNode } from "react";
import type { ArtworkSummary } from "@/lib/data";
import { ArrowRight, ArrowUpRight } from "./icons";
import PageHeroMotion from "./PageHeroMotion";

export function SectionHeading({ eyebrow, title, link, light = false, animate = true }: { eyebrow: string; title: string; link?: { href: string; label?: string }; light?: boolean; animate?: boolean }) {
  // `animate={false}` leaves the entrance to the surrounding section.
  const reveal = animate ? { "data-reveal": true } : {};
  return (
    <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
      <div>
        <span {...reveal} className={`block text-xs uppercase tracking-[0.3em] ${light ? "text-white/50" : "text-text-muted"}`}>
          {eyebrow}
        </span>
        <h2 {...reveal} className={`mt-3 text-3xl font-light md:text-5xl ${light ? "text-white" : "text-foreground"}`}>
          {title}
        </h2>
      </div>
      {link && (
        <Link
          {...reveal}
          href={link.href}
          className="group hidden shrink-0 items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-xs text-foreground transition-colors hover:border-accent hover:text-accent sm:inline-flex"
        >
          {link.label ?? "View All"}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

/** Full-width cover image with an animated title, used at the top of inner pages. */
export function PageHero({ image, eyebrow, title, text, children, tall = false }: { image: string; eyebrow?: string; title: string[]; text?: string; children?: ReactNode; tall?: boolean }) {
  return (
    <PageHeroMotion className={`relative flex items-center overflow-hidden bg-ink ${tall ? "h-[70vh] min-h-[460px]" : "h-[52vh] min-h-[380px]"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img data-hero-img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div data-hero-overlay className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/45 to-ink/75" />
      <div className="relative mx-auto w-full max-w-7xl px-6 text-center md:px-12">
        {eyebrow && <span data-hero-label className="block text-xs uppercase tracking-[0.4em] text-white/65">{eyebrow}</span>}
        <h1 className="mt-4 text-4xl font-light leading-tight text-white md:text-6xl">
          {title.map((line) => (
            <span key={line} className="block overflow-hidden">
              <span data-hero-line className="block">
                {line}
              </span>
            </span>
          ))}
        </h1>
        <div data-hero-divider className="mx-auto mt-6 h-px w-16 bg-accent" />
        {text && (
          <p data-hero-text className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
            {text}
          </p>
        )}
        {children}
      </div>
    </PageHeroMotion>
  );
}

/** `whole` shows the entire image instead of filling the frame. */
export function ArtworkCard({ a, priority = false, whole = false }: { a: ArtworkSummary; priority?: boolean; whole?: boolean }) {
  const sold = a.status === "Sold";
  return (
    <Link href={`/artwork/${a.code}`} className="group block overflow-hidden rounded-xl border border-border bg-background transition-all duration-300 hover:-translate-y-1 hover:border-border-hover hover:shadow-xl">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-alt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={a.image} alt={a.title} loading={priority ? "eager" : "lazy"} className={`h-full w-full ${whole ? "object-contain" : "object-cover"} transition-transform duration-700 group-hover:scale-105`} />
        {sold && <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-[10px] uppercase tracking-wider text-white">Sold</span>}
        <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-sm font-medium text-foreground">{a.title}</h3>
          {a.price && !sold && <span className="shrink-0 text-sm font-medium text-accent">{a.price}</span>}
        </div>
        {a.artistName && <p className="mt-0.5 text-xs text-text-secondary">{a.artistName}</p>}
        <p className="mt-1 line-clamp-1 text-xs text-text-muted">{[a.medium, a.dimensions].filter(Boolean).join(" · ") || " "}</p>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-text-muted">#{a.code}</p>
      </div>
    </Link>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-20 text-center">
      <p className="text-lg font-light text-foreground">{title}</p>
      <p className="mt-2 text-sm text-text-muted">{text}</p>
    </div>
  );
}

export function GridFallback() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="animate-pulse overflow-hidden rounded-xl border border-border">
          <div className="aspect-[4/5] bg-surface-alt" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-2/3 rounded bg-surface-alt" />
            <div className="h-3 w-1/2 rounded bg-surface-alt" />
          </div>
        </div>
      ))}
    </div>
  );
}
