import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { ContactForm } from "@/components/Forms";
import { PageHero } from "@/components/ui";
import { Facebook, Instagram, LinkedIn, Mail, MapPin, MessageCircle, Phone, XLogo } from "@/components/icons";
import { site, whatsappLink } from "@/lib/data";

export const metadata: Metadata = { title: "Contact Us", description: `Get in touch with ${site.name} in ${site.city}, ${site.country}, by phone, email or WhatsApp.` };

const SUBJECTS = ["Artwork Inquiry", "Schedule a Gallery Visit", "Artist Collaboration", "Exhibition Information", "Shipping & Delivery", "General Question"];

export default function ContactPage() {
  const cards = [
    { label: "Call Us", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}`, Icon: Phone },
    { label: "Email", value: site.email, href: `mailto:${site.email}`, Icon: Mail },
    { label: "WhatsApp", value: "Chat with us", href: whatsappLink(), Icon: MessageCircle },
    { label: "Visit", value: `${site.city}, ${site.country}`, href: "#visit", Icon: MapPin },
  ];
  const socials = [
    { label: "Instagram", href: site.social.instagram, Icon: Instagram },
    { label: "Facebook", href: site.social.facebook, Icon: Facebook },
    { label: "X", href: site.social.twitter, Icon: XLogo },
    { label: "LinkedIn", href: site.social.linkedin, Icon: LinkedIn },
  ].filter((s) => s.href);

  return (
    <>
      <PageHero
        image={site.covers.contact}
        eyebrow="Get in Touch"
        title={["Let's Start a", "Conversation"]}
        text="Whether you seek to acquire a piece, learn about an artist, or visit our gallery — we would love to hear from you."
      />

      <Reveal className="relative z-10 -mt-14 px-6 md:px-12">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {cards.map(({ label, value, href, Icon }) => (
            <a
              key={label}
              data-reveal
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group rounded-xl border border-border bg-background p-5 text-center shadow-sm transition-all hover:-translate-y-1 hover:border-accent hover:shadow-lg"
            >
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                <Icon className="h-4 w-4" />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.15em] text-text-muted">{label}</p>
              <p className="mt-1.5 break-words text-sm text-foreground">{value}</p>
            </a>
          ))}
        </div>
      </Reveal>

      <Reveal className="bg-surface px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
          <div id="visit" className="scroll-mt-28">
            <span data-reveal className="text-xs uppercase tracking-[0.3em] text-accent">
              Visit Us
            </span>
            <h2 data-reveal className="mt-3 text-3xl font-light text-foreground md:text-4xl">
              The Gallery
            </h2>
            <p data-reveal className="mt-4 text-sm leading-relaxed text-text-secondary">
              {site.address}
            </p>
            <div data-reveal className="mt-6 overflow-hidden rounded-xl border border-border">
              <iframe
                title="Gallery location"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&z=15&output=embed`}
                className="h-72 w-full grayscale-[40%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div data-reveal className="mt-6 flex gap-3">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-text-muted transition-colors hover:border-accent hover:text-accent"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
          <div data-reveal="right" className="rounded-2xl bg-background p-6 shadow-sm md:p-8">
            <h3 className="text-lg font-medium text-foreground">Send a Message</h3>
            <p className="mb-6 mt-1 text-xs text-text-muted">All fields marked * are required</p>
            <ContactForm email={site.email} subjects={SUBJECTS} />
          </div>
        </div>
      </Reveal>
    </>
  );
}
