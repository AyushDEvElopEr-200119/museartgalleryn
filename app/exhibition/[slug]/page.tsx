import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import { PageHero } from "@/components/ui";
import { ArrowRight, Calendar, ChevronLeft, MapPin, MessageCircle } from "@/components/icons";
import { exhibitionDates, exhibitionStatus, exhibitions, getExhibition, site, whatsappLink } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => exhibitions.map((e) => ({ slug: e.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = getExhibition((await params).slug);
  return e ? { title: e.title, description: `${e.title}. ${exhibitionDates(e)}` } : {};
}

export default async function ExhibitionPage({ params }: Props) {
  const e = getExhibition((await params).slug);
  if (!e) notFound();
  const others = exhibitions.filter((x) => x.slug !== e.slug).slice(0, 3);
  return (
    <>
      <PageHero image={e.coverImageUrl ?? site.covers.exhibition} eyebrow={exhibitionStatus(e)} title={[e.title]} text={e.subtitle ?? undefined}>
        <div data-hero-extra className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/80">
          <span className="flex items-center gap-2">
            <Calendar className="h-4 w-4" /> {exhibitionDates(e)}
          </span>
          {e.venue && (
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4" /> {[e.venue.name, e.venue.city].filter(Boolean).join(", ")}
            </span>
          )}
        </div>
      </PageHero>

      <Reveal className="bg-background px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_300px]">
          <div>
            <Link href="/exhibition" className="mb-8 inline-flex items-center gap-1 text-xs text-text-muted hover:text-accent">
              <ChevronLeft className="h-3.5 w-3.5" /> All Exhibitions
            </Link>
            <h2 data-reveal className="text-xs uppercase tracking-[0.3em] text-accent">
              About this exhibition
            </h2>
            <p data-reveal className="mt-5 text-base leading-[1.9] text-text-secondary">
              {e.description ?? "Details for this exhibition will be added soon."}
            </p>
          </div>
          <aside data-reveal="right" className="h-fit rounded-2xl border border-border bg-surface p-6">
            {e.venue && (
              <>
                <p className="text-xs uppercase tracking-[0.2em] text-text-muted">Venue</p>
                <p className="mt-2 text-sm font-medium text-foreground">{e.venue.name}</p>
                <p className="text-sm text-text-secondary">{[e.venue.address, e.venue.city, e.venue.country].filter(Boolean).join(", ")}</p>
              </>
            )}
            <p className="mt-5 text-xs uppercase tracking-[0.2em] text-text-muted">Dates</p>
            <p className="mt-2 text-sm text-foreground">{exhibitionDates(e)}</p>
            <a
              href={whatsappLink(`Hello, I'd like to know more about the exhibition "${e.title}".`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <MessageCircle className="h-4 w-4" /> {site.phone}
            </a>
          </aside>
        </div>
      </Reveal>

      {others.length > 0 && (
        <Reveal className="bg-surface px-6 py-20 md:px-12 md:py-24">
          <div className="mx-auto max-w-6xl">
            <h2 data-reveal className="mb-10 text-2xl font-light text-foreground md:text-3xl">
              More Exhibitions
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((x) => (
                <Link key={x.slug} data-reveal href={`/exhibition/${x.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-ink">
                  {x.coverImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={x.coverImageUrl} alt={x.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-white/60">{exhibitionDates(x)}</p>
                    <p className="mt-1 flex items-center justify-between text-xl font-light text-white">
                      {x.title} <ArrowRight className="h-4 w-4" />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      )}
    </>
  );
}
