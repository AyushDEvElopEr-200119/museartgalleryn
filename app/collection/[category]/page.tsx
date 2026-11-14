import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CollectionBrowser from "@/components/CollectionBrowser";
import { GridFallback, PageHero } from "@/components/ui";
import { categories, getCategory, summarize, worksInCategory } from "@/lib/data";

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
      <section className="bg-surface px-6 py-20 md:px-12 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Suspense fallback={<GridFallback />}>
            <CollectionBrowser title={c.name} artworks={works.map(summarize)} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
