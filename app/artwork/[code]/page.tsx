import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArtworkGallery from "@/components/ArtworkGallery";
import Reveal from "@/components/Reveal";
import { ArtworkCard } from "@/components/ui";
import { ChevronLeft, MessageCircle, Send } from "@/components/icons";
import { artists, artworkImage, artworks, categories, getArtwork, mailLink, site, summarize, thumb, whatsappLink } from "@/lib/data";

type Props = { params: Promise<{ code: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => artworks.map((a) => ({ code: a.code }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArtwork((await params).code);
  if (!a) return {};
  return {
    title: a.title,
    description: [a.title, a.artistName && `by ${a.artistName}`, a.medium, a.dimensions].filter(Boolean).join(" · "),
    openGraph: { images: [artworkImage(a)] },
  };
}

export default async function ArtworkPage({ params }: Props) {
  const a = getArtwork((await params).code);
  if (!a) notFound();
  const category = categories.find((c) => c.id === a.category);
  const artist = artists.find((x) => (x.displayName || x.fullName) === a.artistName);
  const sold = a.status === "Sold";
  // painting first, then the gallery-wall view
  const ordered = a.images.length > 1 ? [a.images[1], a.images[0], ...a.images.slice(2)] : a.images;
  const related = artworks.filter((w) => w.category === a.category && w.code !== a.code).slice(0, 4);
  const ask = `Hello, I'm interested in "${a.title}" (${a.code}).`;

  const details = [
    ["Product Code", a.code],
    ["Artist", a.artistName],
    ["Medium", a.medium],
    ["Dimensions", a.dimensions],
    ["Year", a.yearCreated ? String(a.yearCreated) : null],
    // "Portfolio" pieces (project and commission work) make no availability claim
    ["Availability", sold ? "Sold" : a.status === "Available" ? "Available" : null],
    ["Price", !sold ? a.price : null],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <>
      <section className="bg-background px-6 pb-20 pt-8 md:px-12 md:pb-28 md:pt-12">
        <div className="mx-auto max-w-7xl">
          <nav className="mb-8 flex items-center gap-2 text-xs text-text-muted">
            <Link href="/collection" className="flex items-center gap-1 hover:text-accent">
              <ChevronLeft className="h-3.5 w-3.5" /> Collection
            </Link>
            {category && (
              <>
                <span>/</span>
                <Link href={`/collection/${category.slug}`} className="hover:text-accent">
                  {category.name}
                </Link>
              </>
            )}
          </nav>
          <Reveal className="grid gap-10 md:grid-cols-[1.15fr_1fr] md:gap-16">
            <div data-reveal="left">
              <ArtworkGallery title={a.title} images={ordered.map((im) => ({ src: im.url, thumb: thumb(im.url) }))} />
            </div>
            <div className="md:pt-4">
              {sold && <span data-reveal className="mb-4 inline-block rounded-full bg-ink px-3 py-1 text-[10px] uppercase tracking-wider text-white">Sold</span>}
              <h1 data-reveal className="text-3xl font-light leading-tight text-foreground md:text-5xl">
                {a.title}
              </h1>
              {artist ? (
                <Link data-reveal href={`/artist/${artist.slug}`} className="mt-3 inline-block text-sm text-text-secondary hover:text-accent">
                  {a.artistName}
                </Link>
              ) : (
                a.artistName && <p data-reveal className="mt-3 text-sm text-text-secondary">{a.artistName}</p>
              )}
              {a.price && !sold && (
                <p data-reveal className="mt-5 text-2xl font-light text-accent">
                  {a.price}
                </p>
              )}
              <dl data-reveal className="mt-8 divide-y divide-border border-y border-border">
                {details.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-3.5">
                    <dt className="text-xs uppercase tracking-wider text-text-muted">{k}</dt>
                    <dd className="text-right text-sm font-medium text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
              {a.description && (
                <p data-reveal className="mt-6 text-sm leading-relaxed text-text-secondary">
                  {a.description}
                </p>
              )}
              <div data-reveal className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={mailLink(`Inquiry: ${a.title} (${a.code})`, ask)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-md bg-accent px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  <Send className="h-4 w-4" /> Inquire Now
                </a>
                <a
                  href={whatsappLink(ask)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 rounded-md border border-border px-6 py-3.5 text-sm text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              </div>
              <p data-reveal className="mt-6 text-xs leading-relaxed text-text-muted">
                For availability, framing and delivery, contact {site.name} at {site.phone} or {site.email}.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {related.length > 0 && (
        <Reveal className="bg-surface px-6 py-20 md:px-12 md:py-24">
          <div className="mx-auto max-w-7xl">
            <h2 data-reveal className="mb-10 text-2xl font-light text-foreground md:text-3xl">
              More from {category?.name ?? "the collection"}
            </h2>
            <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {related.map((w) => (
                <div key={w.code} data-reveal>
                  <ArtworkCard a={summarize(w)} />
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      )}
    </>
  );
}
