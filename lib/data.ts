// All site content comes from two JSON files, read at build time:
//   content/db.json   – artworks, artists, categories, exhibitions…
//   content/site.json – gallery name, contact details, page copy, cover images
import db from "@/content/db.json";
import siteJson from "@/content/site.json";

export type Image = { url: string; key?: string | null; alt?: string };

export type Artwork = {
  id: string;
  code: string;
  title: string;
  artistName: string;
  category: string | null;
  medium: string | null;
  dimensions: string | null;
  yearCreated: number | null;
  images: Image[];
  image: string | null;
  price: string | null;
  status: string;
  description: string | null;
  selected: boolean;
};

export type Artist = {
  id: string;
  slug: string;
  displayName: string;
  fullName?: string;
  bio: string | null;
  photoUrl: string | null;
  featured: boolean;
  city: string | null;
  country: string | null;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  /** One of the gallery's three main lines of business. */
  primary?: boolean;
  enquiry?: { title: string; text: string; button: string };
};

export type Exhibition = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  artistName: string;
  startDate: string;
  endDate: string;
  status: string;
  coverImageUrl: string | null;
  description: string | null;
  venue: { name: string; address: string | null; city: string | null; country: string | null } | null;
};

export type Catalogue = { id: string; slug: string; title: string; year?: string | null; description?: string | null; cover?: string | null; pdfUrl?: string | null };
export type PressRelease = { id: string; slug: string; title: string; date: string; excerpt: string; content: string; image?: string | null };

export type Site = typeof siteJson;

export const site: Site = siteJson;
export const categories = db.categories as Category[];
export const primaryCategories = categories.filter((c) => c.primary);
export const otherCategories = categories.filter((c) => !c.primary);
export const artists = db.artists as Artist[];
export const artworks = db.artworks as unknown as Artwork[];
export const exhibitions = db.exhibitions as unknown as Exhibition[];
export const catalogues = (db.catalogues ?? []) as unknown as Catalogue[];
export const pressReleases = (db.pressReleases ?? []) as unknown as PressRelease[];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getArtwork = (code: string) => artworks.find((a) => a.code === code);
export const getArtist = (slug: string) => artists.find((a) => a.slug === slug);
export const getExhibition = (slug: string) => exhibitions.find((e) => e.slug === slug);
export const artistName = (a: Artist) => a.displayName || a.fullName || "";
export const worksByArtist = (a: Artist) => artworks.filter((w) => w.artistName && w.artistName === artistName(a));
export const worksInCategory = (id: string) => artworks.filter((w) => w.category === id);
export const selectedWorks = () => artworks.filter((w) => w.selected);

/** The 900px version of an image, for grids and cards. */
export function thumb(url: string | null | undefined): string {
  if (!url) return "";
  return url.startsWith("/media/gallerie/") ? url.replace("/media/gallerie/", "/media/thumbs/").replace(/\.(png|jpe?g)$/i, ".jpg") : url;
}

/** Plain painting image when an artwork has one, else its first image. */
export const artworkImage = (a: Artwork) => a.images[1]?.url ?? a.images[0]?.url ?? a.image ?? "";

const STATUS: Record<string, "current" | "upcoming" | "past"> = { live: "current", planning: "upcoming", completed: "past" };
export const exhibitionStatus = (e: Exhibition) => STATUS[e.status] ?? (e.status as "current" | "upcoming" | "past");

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
export function exhibitionDates(e: Exhibition): string {
  if (!e.startDate) return "";
  return `${fmt(e.startDate, { month: "short", day: "numeric" })} — ${fmt(e.endDate || e.startDate, { month: "short", day: "numeric", year: "numeric" })}`;
}

export const whatsappLink = (text?: string) => `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const mailLink = (subject: string, body = "") =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

/** What client-side lists need of an artwork (keeps page payloads small). */
export type ArtworkSummary = Pick<Artwork, "code" | "title" | "artistName" | "category" | "medium" | "dimensions" | "price" | "status"> & { image: string };
export const summarize = (a: Artwork): ArtworkSummary => ({
  code: a.code,
  title: a.title,
  artistName: a.artistName,
  category: a.category,
  medium: a.medium,
  dimensions: a.dimensions,
  price: a.price,
  status: a.status,
  image: thumb(artworkImage(a)),
});

const link = (c: Category) => ({ label: c.name, href: `/collection/${c.slug}` });

// The three main sections sit directly in the bar; everything else is under "More".
export const NAV = [
  { label: "Home", href: "/" },
  ...primaryCategories.map(link),
  {
    label: "More",
    href: "/collection",
    submenu: [
      { label: "All Artworks", href: "/collection" },
      ...otherCategories.map(link),
      { label: "Artist", href: "/artist" },
      { label: "Exhibitions", href: "/exhibition" },
      { label: "Catalogue", href: "/catalogue" },
      { label: "Press Release", href: "/press-release" },
    ],
  },
  { label: "About", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];
