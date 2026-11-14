import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { EmptyState, PageHero } from "@/components/ui";
import { ArrowUpRight } from "@/components/icons";
import { artistName, artists, site, thumb, worksByArtist } from "@/lib/data";

export const metadata: Metadata = { title: "Artists", description: `Artists represented by ${site.name}.` };

export default function ArtistsPage() {
  const featured = artists.filter((a) => a.featured);
  return (
    <>
      <PageHero image={site.covers.artist} eyebrow="Spotlight" title={["Our Artists"]} text="Meet the artists whose work fills the gallery." />

      {featured.length > 0 && (
        <Reveal className="bg-surface px-6 py-20 md:px-12 md:py-24">
          <div className="mx-auto max-w-7xl">
            <span data-reveal className="text-xs uppercase tracking-[0.3em] text-text-muted">
              Spotlight
            </span>
            <h2 data-reveal className="mt-3 text-3xl font-light text-foreground md:text-4xl">
              Featured Artists
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {featured.map((a) => (
                <Link
                  key={a.slug}
                  data-reveal
                  href={`/artist/${a.slug}`}
                  className="group grid overflow-hidden rounded-2xl border border-border bg-background transition-all hover:-translate-y-1 hover:shadow-xl sm:grid-cols-[200px_1fr]"
                >
                  <Portrait a={a} className="aspect-[4/3] sm:aspect-auto sm:h-full" />
                  <div className="p-6">
                    <p className="text-xl font-light text-foreground group-hover:text-accent">{artistName(a)}</p>
                    <p className="mt-1 text-xs text-text-muted">{[a.city, a.country].filter(Boolean).join(", ")}</p>
                    {a.bio && <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-text-secondary">{a.bio}</p>}
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs text-accent">
                      View profile <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      <Reveal className="bg-background px-6 py-20 md:px-12 md:py-24">
        <div className="mx-auto max-w-7xl">
          <span data-reveal className="text-xs uppercase tracking-[0.3em] text-text-muted">
            Directory
          </span>
          <h2 data-reveal className="mt-3 text-3xl font-light text-foreground md:text-4xl">
            All Artists
          </h2>
          <p data-reveal className="mt-2 text-sm text-text-muted">
            {artists.length} {artists.length === 1 ? "artist" : "artists"}
          </p>
          {artists.length ? (
            <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
              {artists.map((a) => (
                <Link key={a.slug} data-reveal href={`/artist/${a.slug}`} className="group">
                  <Portrait a={a} className="aspect-[3/4] rounded-xl" />
                  <p className="mt-3 text-sm font-medium text-foreground group-hover:text-accent">{artistName(a)}</p>
                  <p className="text-xs text-text-muted">
                    {worksByArtist(a).length ? `${worksByArtist(a).length} works` : [a.city, a.country].filter(Boolean).join(", ")}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState title="No artists yet" text="Artists will appear here when they are added." />
            </div>
          )}
        </div>
      </Reveal>
    </>
  );
}

function Portrait({ a, className = "" }: { a: (typeof artists)[number]; className?: string }) {
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-surface-alt ${className}`}>
      {a.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb(a.photoUrl)} alt={artistName(a)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <span className="text-5xl font-light text-text-muted">{artistName(a).charAt(0)}</span>
      )}
    </div>
  );
}
