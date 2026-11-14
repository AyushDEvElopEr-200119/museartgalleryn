import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { PageHero } from "@/components/ui";
import { ArrowRight } from "@/components/icons";
import { site } from "@/lib/data";

export const metadata: Metadata = { title: "About Us", description: `About ${site.name}, an art gallery in ${site.city}, ${site.country}.` };

export default function AboutPage() {
  const a = site.about;
  return (
    <>
      <PageHero image={site.covers.about} eyebrow={a.eyebrow} title={a.title} text={a.intro} tall />

      <Reveal className="bg-background px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 md:items-center md:gap-20">
          <div>
            <span data-reveal className="text-xs uppercase tracking-[0.3em] text-accent">
              About Us
            </span>
            <h2 data-reveal className="mt-4 text-3xl font-light leading-snug text-foreground md:text-5xl">
              {a.heading}
            </h2>
            <div data-reveal className="mt-6 h-px w-16 bg-accent" />
            {a.paragraphs.map((p) => (
              <p key={p} data-reveal className="mt-6 text-sm leading-[1.9] text-text-secondary md:text-base">
                {p}
              </p>
            ))}
          </div>
          <div data-reveal="right" className="overflow-hidden rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.image} alt={a.imageAlt} className="h-full w-full object-cover" />
          </div>
        </div>
      </Reveal>

      <Reveal className="bg-surface px-6 py-24 text-center md:px-12 md:py-28">
        <span data-reveal className="text-xs uppercase tracking-[0.3em] text-accent">
          Join Us
        </span>
        <h2 data-reveal className="mt-4 text-3xl font-light text-foreground md:text-5xl">
          Experience Art in Person
        </h2>
        <p data-reveal className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-text-secondary md:text-base">
          Visit our gallery in {site.city} to see the collection up close. Whether you are a seasoned collector or discovering art for the first time — there is something here for you.
        </p>
        <div data-reveal className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
            Plan Your Visit <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/artist" className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm text-foreground transition-colors hover:border-accent hover:text-accent">
            Explore Artists
          </Link>
        </div>
      </Reveal>
    </>
  );
}
