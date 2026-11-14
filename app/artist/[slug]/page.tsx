import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import { ArtworkCard, EmptyState } from "@/components/ui";
import { ChevronLeft, MessageCircle } from "@/components/icons";
import { artistName, artists, getArtist, summarize, thumb, whatsappLink, worksByArtist } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => artists.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArtist((await params).slug);
  return a ? { title: artistName(a), description: a.bio ?? undefined } : {};
}

export default async function ArtistPage({ params }: Props) {
  const a = getArtist((await params).slug);
  if (!a) notFound();
  const name = artistName(a);
  const works = worksByArtist(a);
  return (
    <>
      <Reveal className="bg-surface px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Link href="/artist" className="mb-8 inline-flex items-center gap-1 text-xs text-text-muted hover:text-accent">
            <ChevronLeft className="h-3.5 w-3.5" /> All Artists
          </Link>
          <div className="grid gap-10 md:grid-cols-[360px_1fr] md:gap-16">
            <div data-reveal="left" className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-alt">
              {a.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb(a.photoUrl)} alt={name} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="text-8xl font-light text-text-muted">{name.charAt(0)}</span>
              )}
            </div>
            <div className="flex flex-col justify-center">
              <span data-reveal className="text-xs uppercase tracking-[0.3em] text-accent">
                Artist
              </span>
              <h1 data-reveal className="mt-3 text-4xl font-light text-foreground md:text-6xl">
                {name}
              </h1>
              {(a.city || a.country) && (
                <p data-reveal className="mt-2 text-sm text-text-muted">
                  {[a.city, a.country].filter(Boolean).join(", ")}
                </p>
              )}
              <div data-reveal className="mt-6 h-px w-16 bg-accent" />
              {a.bio && (
                <p data-reveal className="mt-6 max-w-2xl text-sm leading-[1.9] text-text-secondary md:text-base">
                  {a.bio}
                </p>
              )}
              <div data-reveal className="mt-8">
                <a
                  href={whatsappLink(`Hello, I'd like to know more about works by ${name}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  <MessageCircle className="h-4 w-4" /> Ask about this artist
                </a>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="bg-background px-6 py-20 md:px-12 md:py-24">
        <div className="mx-auto max-w-7xl">
          <h2 data-reveal className="mb-10 text-2xl font-light text-foreground md:text-3xl">
            Works by {name}
          </h2>
          {works.length ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
              {works.map((w) => (
                <div key={w.code} data-reveal>
                  <ArtworkCard a={summarize(w)} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No works listed yet" text="Works by this artist will appear here once they are attributed." />
          )}
        </div>
      </Reveal>
    </>
  );
}
