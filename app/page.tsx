import Link from "next/link";
import HeroSlider from "@/components/HeroSlider";
import HomeMotion from "@/components/HomeMotion";
import { EnquiryButtons } from "@/components/Enquiry";
import { ContactForm } from "@/components/Forms";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "@/components/icons";
import { SectionHeading } from "@/components/ui";
import {
  artistName,
  artists,
  artworkImage,
  exhibitionDates,
  exhibitions,
  otherCategories,
  primaryCategories,
  selectedWorks,
  site,
  thumb,
  whatsappLink,
  worksInCategory,
  type Category,
} from "@/lib/data";

export default function HomePage() {
  const works = selectedWorks();
  const featured = artists.filter((a) => a.featured).slice(0, 8);
  const heroSlides = site.hero.map((s) => {
    const category = [...primaryCategories, ...otherCategories].find((c) => s.cta.href === `/collection/${c.slug}`);
    return { ...s, thumbs: s.images.map(thumb), count: category ? worksInCategory(category.id).length : 0 };
  });

  return (
    <>
      <HeroSlider intro={site.heroIntro} slides={heroSlides} whatsapp={whatsappLink()} />

      {/* The three main lines of business */}
      <HomeMotion variant="categories" className="bg-background px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div data-anim="heading">
            <SectionHeading animate={false} eyebrow="What We Do" title="Paintings, Portraits & Hotel Art" link={{ href: "/collection" }} />
          </div>
          <div data-anim="grid" className="grid gap-8 md:grid-cols-3 md:gap-6">
            {primaryCategories.map((c, i) => (
              <BusinessPanel key={c.slug} c={c} number={i + 1} />
            ))}
          </div>
          <p className="mt-12 flex flex-wrap items-center justify-center gap-3 text-sm text-text-muted">
            Also in the collection
            {otherCategories.map((c) => (
              <Link key={c.slug} href={`/collection/${c.slug}`} className="rounded-full border border-border px-4 py-1.5 text-xs text-text-secondary transition-colors hover:border-accent hover:text-accent">
                {c.name} ({worksInCategory(c.id).length})
              </Link>
            ))}
          </p>
        </div>
      </HomeMotion>

      {/* Selected works */}
      <HomeMotion variant="works" className="bg-surface py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-12">
          <div data-anim="heading">
            <SectionHeading animate={false} eyebrow="Gallery" title="Selected Works" link={{ href: "/collection/realistic-paintings" }} />
          </div>
        </div>
        <div className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 md:px-[max(3rem,calc((100vw-80rem)/2+3rem))]">
          {works.map((a) => (
            <Link
              key={a.code}
              href={`/artwork/${a.code}`}
              className="group w-[62vw] shrink-0 snap-start sm:w-[260px]"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-alt">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(artworkImage(a))} alt={a.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <p className="mt-3 line-clamp-1 text-sm text-foreground">{a.title}</p>
              <p className="text-xs text-text-muted">{a.medium}</p>
              <p className="mt-1 flex items-center gap-2 text-xs">
                <span className="font-mono text-text-muted">#{a.code}</span>
                {a.price && <span className="font-medium text-accent">{a.price}</span>}
              </p>
            </Link>
          ))}
        </div>
      </HomeMotion>

      {/* Featured artists */}
      {featured.length > 0 && (
        <HomeMotion variant="artists" className="bg-background py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-6 md:px-12">
            <div data-anim="heading">
              <SectionHeading animate={false} eyebrow="Our Artists" title="Featured Artists" link={{ href: "/artist" }} />
            </div>
            <div data-anim="grid" className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
              {featured.map((a) => (
                <Link key={a.slug} data-anim="card" href={`/artist/${a.slug}`} className="group">
                  <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl bg-surface-alt">
                    {a.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb(a.photoUrl)} alt={artistName(a)} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <span className="text-5xl font-light text-text-muted">{artistName(a).charAt(0)}</span>
                    )}
                  </div>
                  <p className="mt-3 text-sm font-medium text-foreground group-hover:text-accent">{artistName(a)}</p>
                  <p className="text-xs text-text-muted">{[a.city, a.country].filter(Boolean).join(", ")}</p>
                  {a.bio && <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-text-secondary">{a.bio}</p>}
                </Link>
              ))}
            </div>
          </div>
        </HomeMotion>
      )}

      {/* Exhibitions */}
      {exhibitions.length > 0 && (
        <HomeMotion variant="exhibitions" className="bg-surface px-6 py-24 md:px-12 md:py-32">
          <div className="mx-auto max-w-7xl">
            <div data-anim="heading">
              <SectionHeading animate={false} eyebrow="Exhibitions" title="Previous & Current" link={{ href: "/exhibition" }} />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {exhibitions.slice(0, 3).map((e) => (
                <Link key={e.slug} data-anim="card" href={`/exhibition/${e.slug}`} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-ink">
                  {e.coverImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.coverImageUrl} alt={e.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p data-anim="text" className="text-[10px] uppercase tracking-[0.25em] text-white/60">{exhibitionDates(e)}</p>
                    <h3 data-anim="text" className="mt-2 text-2xl font-light text-white">{e.title}</h3>
                    <span data-anim="text" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-white/10 py-2.5 text-xs text-white backdrop-blur-md transition-colors group-hover:bg-white group-hover:text-ink">
                      View Exhibition <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </HomeMotion>
      )}

      {/* Contact */}
      <HomeMotion variant="contact" className="bg-surface px-6 pb-20 md:px-12 md:pb-28">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 md:items-center">
          <div data-anim="left">
            <span className="text-xs uppercase tracking-[0.3em] text-accent">
              Get in Touch
            </span>
            <h2 className="mt-3 text-3xl font-light text-foreground md:text-5xl">
              Begin Your Art Journey
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-text-secondary md:text-base">
              Whether you are looking to acquire a piece, learn about an artist, or visit our gallery — we would love to hear from you.
            </p>
            <ul className="mt-8 space-y-4 text-sm text-text-secondary">
              <li>
                <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-accent">
                  <IconDot>
                    <Phone className="h-4 w-4" />
                  </IconDot>
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="flex items-center gap-3 hover:text-accent">
                  <IconDot>
                    <Mail className="h-4 w-4" />
                  </IconDot>
                  {site.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <IconDot>
                  <MapPin className="h-4 w-4" />
                </IconDot>
                {site.address}
              </li>
            </ul>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-5 py-2.5 text-sm text-accent transition-colors hover:bg-accent hover:text-white"
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <div data-anim="right" className="rounded-2xl bg-background p-6 shadow-sm md:p-8">
            <h3 className="text-base font-medium text-foreground">Send a Message</h3>
            <p className="mb-6 mt-1 text-xs text-text-muted">We reply within 24 hours</p>
            <ContactForm email={site.email} compact />
          </div>
        </div>
      </HomeMotion>
    </>
  );
}

function IconDot({ children }: { children: React.ReactNode }) {
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">{children}</span>;
}

function BusinessPanel({ c, number }: { c: Category; number: number }) {
  const count = worksInCategory(c.id).length;
  const href = `/collection/${c.slug}`;
  return (
    <article data-anim="card" className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
      <Link href={href} className="group relative block aspect-[4/5] overflow-hidden bg-ink" aria-label={`View ${c.name}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumb(c.image)} alt={c.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-[10px] uppercase tracking-[0.25em] text-gold-light">
            {String(number).padStart(2, "0")} · {count} {count === 1 ? "work" : "works"}
          </p>
          <h3 className="mt-2 text-2xl font-light text-white lg:text-3xl">{c.name}</h3>
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <p className="flex-1 text-sm leading-relaxed text-text-secondary">{c.description}</p>
        <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-accent">
          View {c.name} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <div className="border-t border-border pt-4 text-text-secondary">
          <EnquiryButtons category={c} compact />
        </div>
      </div>
    </article>
  );
}
