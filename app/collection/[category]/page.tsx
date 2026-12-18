import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CollectionBrowser from "@/components/CollectionBrowser";
import CollectionIntro from "@/components/collection/CollectionIntro";
import GalleryWalk from "@/components/collection/GalleryWalk";
import { EnquiryButtons } from "@/components/Enquiry";
import Reveal from "@/components/Reveal";
import { ArtworkCard, GridFallback } from "@/components/ui";
import { artworkImage, categories, getCategory, primaryCategories, summarize, thumb, whatsappLink, worksInCategory } from "@/lib/data";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => categories.map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).category);
  return c ? { title: c.name, description: c.description } : {};
}

/** Wraps the last word in the gallery's italic gold, as in the home page titles. */
function Accent({ text }: { text: string }) {
  const words = text.split(" ");
  const last = words.pop();
  return (
    <>
      {words.length > 0 && `${words.join(" ")} `}
      <span className="italic text-[#8f7430]">{last}</span>
    </>
  );
}

export default async function CategoryPage({ params }: Props) {
  const c = getCategory((await params).category);
  if (!c) notFound();
  const works = worksInCategory(c.id);
  const index = primaryCategories.findIndex((p) => p.slug === c.slug);

  const images = [...new Set([c.image, ...works.map(artworkImage)].filter(Boolean))];
  const wall = images.slice(0, 4).map((src, i) => ({ src: i === 0 ? src : thumb(src), alt: c.name }));
  const mediums = new Set(works.map((w) => w.medium).filter(Boolean)).size;
  const available = works.filter((w) => w.status === "Available").length;
  const stats = [
    { value: String(works.length), label: works.length === 1 ? "Work" : "Works" },
    available ? { value: String(available), label: "Available" } : { value: "100%", label: "Hand-made" },
    mediums ? { value: String(mediums), label: mediums === 1 ? "Medium" : "Mediums" } : { value: "Oman", label: "Studio" },
  ];
  const walk = works.slice(0, 10).map((a) => ({
    code: a.code,
    title: a.title,
    image: thumb(artworkImage(a)),
    meta: [a.medium, a.dimensions].filter(Boolean).join(" · "),
  }));
  const enquiryImage = images[1] ?? images[0];

  return (
    <>
      <CollectionIntro
        name={c.name}
        description={c.description}
        index={index >= 0 ? index : null}
        total={primaryCategories.length}
        stats={stats}
        wall={wall}
        tabs={c.primary ? primaryCategories.map((p) => ({ name: p.name, href: `/collection/${p.slug}`, count: worksInCategory(p.id).length, active: p.slug === c.slug })) : []}
        enquire={whatsappLink(`Hello, I have an enquiry about ${c.name}.`)}
      />

      {walk.length >= 5 && <GalleryWalk works={walk} total={works.length} />}

      {/* Every work */}
      <section id="works" className="scroll-mt-28 border-t border-ink/10 bg-background px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mb-10 md:mb-14">
            <p data-reveal className="text-[11px] uppercase tracking-[0.35em] text-[#8f7430]">
              The index
            </p>
            <h2 data-reveal className="mt-3 font-display text-4xl font-light leading-none text-ink md:text-6xl">
              <Accent text={works.length > 6 ? `All ${works.length} works` : `The ${works.length === 1 ? "work" : "works"}`} />
            </h2>
          </Reveal>
          {works.length <= 6 ? (
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2">
              {works.map((a, i) => (
                <ArtworkCard key={a.code} a={summarize(a)} priority={i < 4} whole />
              ))}
            </div>
          ) : (
            <Suspense fallback={<GridFallback />}>
              <CollectionBrowser artworks={works.map(summarize)} />
            </Suspense>
          )}
        </div>
      </section>

      {c.enquiry && (
        <section className="relative isolate overflow-hidden bg-surface px-6 py-20 md:px-12 md:py-28">
          <Reveal className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <p data-reveal className="text-[11px] uppercase tracking-[0.35em] text-[#8f7430]">
                Enquiries
              </p>
              <h2 data-reveal className="mt-4 font-display text-4xl font-light leading-[0.95] text-ink md:text-6xl">
                <Accent text={c.enquiry.title} />
              </h2>
              <p data-reveal className="mt-6 max-w-lg text-[15px] leading-relaxed text-text-secondary md:text-base">
                {c.enquiry.text}
              </p>
              <div data-reveal className="mt-9 text-ink">
                <EnquiryButtons category={c} />
              </div>
            </div>
            <div data-reveal="right" className="relative mx-auto w-full max-w-[420px] lg:col-span-5">
              <div aria-hidden className="absolute -right-4 -top-4 h-full w-full rounded-full border border-[#8f7430]/40" />
              <div className="relative aspect-square overflow-hidden rounded-full shadow-[0_40px_80px_-30px_rgba(70,45,20,0.5)] ring-[10px] ring-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(enquiryImage)} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div aria-hidden className="absolute -bottom-2 left-2 h-[22%] w-[22%] rounded-full bg-[#b55638]" />
              <div aria-hidden className="absolute -left-6 top-[18%] -z-10 h-[38%] w-[38%] rounded-full bg-[#fcc67c]" />
            </div>
          </Reveal>
        </section>
      )}
    </>
  );
}
