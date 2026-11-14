import type { Metadata } from "next";
import ExhibitionList from "@/components/ExhibitionList";
import { PageHero } from "@/components/ui";
import { exhibitionDates, exhibitionStatus, exhibitions, site } from "@/lib/data";

export const metadata: Metadata = { title: "Exhibitions", description: `Current, upcoming and past exhibitions at ${site.name}.` };

export default function ExhibitionsPage() {
  const items = exhibitions.map((e) => ({
    slug: e.slug,
    title: e.title,
    subtitle: e.subtitle,
    dates: exhibitionDates(e),
    status: exhibitionStatus(e),
    image: e.coverImageUrl,
    venue: e.venue ? [e.venue.name, e.venue.city].filter(Boolean).join(", ") : null,
    description: e.description,
  }));
  return (
    <>
      <PageHero
        image={site.covers.exhibition}
        eyebrow="Exhibitions"
        title={["Discover", "Exhibitions"]}
        text="Experience art in its most immersive form — curated exhibitions that tell stories, provoke thought, and celebrate creativity."
      />
      <section className="bg-surface px-6 py-20 md:px-12 md:py-24">
        <div className="mx-auto max-w-6xl">
          <ExhibitionList items={items} />
        </div>
      </section>
    </>
  );
}
