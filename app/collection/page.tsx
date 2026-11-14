import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CollectionBrowser from "@/components/CollectionBrowser";
import Reveal from "@/components/Reveal";
import { GridFallback, PageHero } from "@/components/ui";
import { ArrowUpRight } from "@/components/icons";
import { artists, artworks, categories, site, summarize, thumb, worksInCategory } from "@/lib/data";

export const metadata: Metadata = { title: "Collection", description: `Browse the ${site.name} collection: ${categories.map((c) => c.name).join(", ")}.` };

export default function CollectionPage() {
  const stats = [
    { value: `${Math.floor(artworks.length / 10) * 10}+`, label: "Artworks" },
    { value: String(artists.length), label: artists.length === 1 ? "Artist" : "Artists" },
    { value: String(categories.length), label: "Art Forms" },
  ];
  return (
    <>
      <PageHero image={site.covers.collection} eyebrow="Explore" title={["The", "Collection"]} text={`Discover over ${Math.floor(artworks.length / 100) * 100} artworks across ${categories.map((c) => c.name.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}.`}>
        <div data-hero-extra className="mt-8 flex justify-center gap-10">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-xl font-light text-white md:text-2xl">{s.value}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-white/55">{s.label}</p>
            </div>
          ))}
        </div>
      </PageHero>

      <Reveal className="bg-background px-6 py-20 md:px-12 md:py-24">
        <div className="mx-auto max-w-7xl">
          <span data-reveal className="text-xs uppercase tracking-[0.3em] text-text-muted">
            Browse By
          </span>
          <h2 data-reveal className="mt-3 text-3xl font-light text-foreground md:text-4xl">
            Categories
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <Link key={c.slug} data-reveal href={`/collection/${c.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(c.image)} alt={c.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-white/60">{worksInCategory(c.id).length} works</p>
                    <h3 className="mt-1 text-xl font-light text-white">{c.name}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-white/70">{c.description}</p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-colors group-hover:bg-white group-hover:text-ink">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>

      <section className="bg-surface px-6 py-20 md:px-12 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Suspense fallback={<GridFallback />}>
            <CollectionBrowser title="All Artworks" artworks={artworks.map(summarize)} categories={categories.map(({ id, slug, name }) => ({ id, slug, name }))} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
