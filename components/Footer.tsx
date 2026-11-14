import Link from "next/link";
import { categories, site, whatsappLink } from "@/lib/data";
import { NewsletterForm } from "./Forms";
import { ArrowRight, Facebook, Instagram, LinkedIn, Mail, MapPin, MessageCircle, Phone, XLogo } from "./icons";

const gallery = [{ label: "Artists", href: "/artist" }, ...categories.map((c) => ({ label: c.name, href: `/collection/${c.slug}` })), { label: "View All", href: "/collection" }];
const explore = [
  { label: "Exhibitions", href: "/exhibition" },
  { label: "About Us", href: "/about" },
  { label: "Catalogue", href: "/catalogue" },
  { label: "Press", href: "/press-release" },
  { label: "Contact", href: "/contact" },
];
const socials = [
  { label: "Instagram", href: site.social.instagram, Icon: Instagram },
  { label: "Facebook", href: site.social.facebook, Icon: Facebook },
  { label: "X", href: site.social.twitter, Icon: XLogo },
  { label: "LinkedIn", href: site.social.linkedin, Icon: LinkedIn },
].filter((s) => s.href);

export default function Footer() {
  return (
    <footer className="relative overflow-hidden">
      <div className="relative bg-ink">
        <div className="pointer-events-none absolute -left-32 -top-32 h-64 w-64 rounded-full bg-accent/10 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-48 w-48 rounded-full bg-amber-500/10 blur-[80px]" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 py-16 md:flex-row md:justify-between md:px-12 md:py-20">
          <div className="text-center md:text-left">
            <span className="text-[10px] uppercase tracking-[0.35em] text-amber-400/60">Newsletter</span>
            <h3 className="mt-2 text-2xl font-light text-white/90 md:text-3xl">Stay in the Loop</h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/45">Exhibition updates, new artwork alerts, and gallery events delivered to your inbox.</p>
          </div>
          <NewsletterForm email={site.email} />
        </div>
      </div>

      <div className="relative bg-gradient-to-br from-[#f6e3d6] via-[#f3ddd0] to-[#efd6c6]">
        <div className="pointer-events-none absolute -right-20 top-16 h-52 w-52 rounded-full border border-white/40" />
        <div className="pointer-events-none absolute -right-16 top-20 h-40 w-40 rounded-full border border-white/30" />
        <div className="pointer-events-none absolute -left-12 bottom-24 h-36 w-36 rounded-full border border-white/30" />
        <div className="relative mx-auto max-w-6xl px-6 py-14 md:px-12 md:py-20">
          <div className="grid gap-10 md:grid-cols-12 md:gap-6">
            <div className="md:col-span-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={site.logo} alt={site.name} className="h-12 w-auto rounded-sm" />
              <p className="mt-5 max-w-xs text-sm leading-[1.8] text-[#6B5F53]">{site.footerText}</p>
              <div className="mt-6 flex items-center gap-3">
                {socials.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d9c3b4] text-[#8a7a6d] transition-all duration-300 hover:border-accent hover:text-accent"
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            </div>
            {[
              ["Gallery", gallery],
              ["Explore", explore],
            ].map(([title, links]) => (
              <div key={title as string} className="md:col-span-2">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#9C8E82]">{title as string}</h4>
                <ul className="mt-5 space-y-3">
                  {(links as { label: string; href: string }[]).map((l) => (
                    <li key={l.href + l.label}>
                      <Link href={l.href} className="text-sm text-[#5C5650] transition-colors hover:text-accent">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="md:col-span-4">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#9C8E82]">Visit Us</h4>
              <ul className="mt-5 space-y-4 text-sm text-[#5C5650]">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {site.address}
                </li>
                <li>
                  <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="flex gap-3 hover:text-accent">
                    <Phone className="h-4 w-4 shrink-0 text-accent" />
                    {site.phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${site.email}`} className="flex gap-3 hover:text-accent">
                    <Mail className="h-4 w-4 shrink-0 text-accent" />
                    {site.email}
                  </a>
                </li>
              </ul>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-white/40 px-5 py-2.5 text-sm text-accent transition-colors hover:bg-accent hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-ink">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-white/40 md:flex-row md:px-12">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p>
            {site.address.split(",").slice(-2).join(",").trim()}
          </p>
        </div>
      </div>
    </footer>
  );
}
