import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CollectionBrowser from "@/components/CollectionBrowser";
import { EnquiryButtons } from "@/components/Enquiry";
import { ArtworkCard, GridFallback, PageHero } from "@/components/ui";
import { categories, getCategory, primaryCategories, summarize, worksInCategory } from "@/lib/data";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => categories.map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).category);
  return c ? { title: c.name, description: c.description } : {};
}

export default async function CategoryPage({ params }: Props) {
  const c = getCategory((await params).category);
  if (!c) notFound();
  const works = worksInCategory(c.id);
  return (
    <>
      <PageHero image={c.image} eyebrow="Collection" title={[c.name]} text={c.description} />
      {c.primary && (
        <nav aria-label="Main sections" className="border-b border-border bg-background px-6 py-4">
          <ul className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto md:justify-center">
            {primaryCategories.map((p) => (
              <li key={p.slug} className="shrink-0">
                <Link
                  href={`/collection/${p.slug}`}
                  aria-current={p.slug === c.slug ? "page" : undefined}
                  className={`block rounded-full px-5 py-2 text-sm transition-colors ${p.slug === c.slug ? "bg-ink text-white" : "border border-border text-text-secondary hover:border-accent hover:text-accent"}`}
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <section className="bg-surface px-6 py-16 md:px-12 md:py-20">
        <div className="mx-auto max-w-7xl">
          {/* a handful of works are shown large; searching and filtering only help with more */}
          {works.length <= 6 ? (
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2">
              {works.map((a, i) => (
                <ArtworkCard key={a.code} a={summarize(a)} priority={i < 4} whole />
              ))}
            </div>
          ) : (
            <Suspense fallback={<GridFallback />}>
              <CollectionBrowser title={c.name} artworks={works.map(summarize)} />
            </Suspense>
          )}
        </div>
      </section>
      {c.enquiry && (
        <section className="bg-ink px-6 py-16 text-center text-white md:px-12 md:py-20">
          <div className="mx-auto flex max-w-2xl flex-col items-center">
            <h2 className="text-3xl font-light md:text-4xl">{c.enquiry.title}</h2>
            <p className="mb-8 mt-4 text-sm leading-relaxed text-white/70 md:text-base">{c.enquiry.text}</p>
            <EnquiryButtons category={c} />
          </div>
        </section>
      )}
    </>
  );
}
