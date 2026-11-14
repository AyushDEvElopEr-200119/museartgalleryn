import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { EmptyState, PageHero } from "@/components/ui";
import { ArrowUpRight } from "@/components/icons";
import { catalogues, site, thumb } from "@/lib/data";

export const metadata: Metadata = { title: "Catalogues", description: `Exhibition catalogues published by ${site.name}.` };

export default function CataloguePage() {
  return (
    <>
      <PageHero image={site.covers.collection} eyebrow="Flash & Media" title={["Catalogues"]} text="Explore our published exhibition catalogues — featuring artist profiles, essays, and full-colour reproductions." />
      <Reveal className="bg-surface px-6 py-20 md:px-12 md:py-24">
        <div className="mx-auto max-w-7xl">
          {catalogues.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {catalogues.map((c) => (
                <a
                  key={c.slug}
                  data-reveal
                  href={c.pdfUrl ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group overflow-hidden rounded-2xl border border-border bg-background transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-surface-alt">
                    {c.cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb(c.cover)} alt={c.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    )}
                  </div>
                  <div className="p-5">
                    {c.year && <p className="text-xs text-text-muted">{c.year}</p>}
                    <p className="mt-1 flex items-center justify-between text-lg font-light text-foreground group-hover:text-accent">
                      {c.title} <ArrowUpRight className="h-4 w-4" />
                    </p>
                    {c.description && <p className="mt-2 line-clamp-2 text-sm text-text-secondary">{c.description}</p>}
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div data-reveal>
              <EmptyState title="No catalogues yet" text="Published catalogues will appear here." />
            </div>
          )}
        </div>
      </Reveal>
    </>
  );
}
