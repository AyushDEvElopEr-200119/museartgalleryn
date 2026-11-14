import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { EmptyState, PageHero } from "@/components/ui";
import { pressReleases, site, thumb } from "@/lib/data";

export const metadata: Metadata = { title: "Press Releases", description: `News and announcements from ${site.name}.` };

export default function PressPage() {
  const fmt = (d: string) => (d ? new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }) : "");
  return (
    <>
      <PageHero image={site.covers.exhibition} eyebrow="Flash & Media" title={["Press Releases"]} text={`News, announcements, and updates from ${site.name}.`} />
      <Reveal className="bg-surface px-6 py-20 md:px-12 md:py-24">
        <div className="mx-auto max-w-4xl space-y-6">
          {pressReleases.length ? (
            pressReleases.map((p) => (
              <article key={p.slug} id={p.slug} data-reveal className="scroll-mt-28 overflow-hidden rounded-2xl border border-border bg-background md:grid md:grid-cols-[240px_1fr]">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb(p.image)} alt="" className="h-full w-full object-cover" />
                )}
                <div className="p-6">
                  <p className="text-xs text-text-muted">{fmt(p.date)}</p>
                  <h2 className="mt-1 text-xl font-light text-foreground">{p.title}</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text-secondary">{p.content || p.excerpt}</p>
                </div>
              </article>
            ))
          ) : (
            <div data-reveal>
              <EmptyState title="No press releases yet" text="Press releases will appear here when published." />
            </div>
          )}
        </div>
      </Reveal>
    </>
  );
}
