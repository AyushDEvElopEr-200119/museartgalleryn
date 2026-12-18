"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Close, Menu } from "./icons";
import { getLenis } from "./SmoothScroll";

type Item = { label: string; href: string; submenu?: { label: string; href: string }[] };

/**
 * Site header: logo at the left, the links in a rounded pill at the centre and
 * an enquiry button at the right. On the home page it floats, see-through,
 * over the dark hero and turns solid once the hero has scrolled away; on other
 * pages it is solid from the start. Below `lg` the links move into a
 * full-screen menu.
 */
export default function Header({ nav, logo, logoLight, name, enquire }: { nav: Item[]; logo: string; logoLight: string; name: string; enquire: string }) {
  const pathname = usePathname();
  const home = pathname === "/";
  const [open, setOpen] = useState(false);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setOpenSub(null);
  }

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      setPastHero(window.scrollY > window.innerHeight - 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) getLenis()?.stop();
    else getLenis()?.start();
  }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  /** Light text over the home hero; dark everywhere else, and while the menu is open. */
  const dark = home && !pastHero && !open;

  const tone = dark
    ? { link: "text-white/80 hover:text-white", on: "text-gold-light", pill: "border-white/15 bg-white/[0.07]" }
    : { link: "text-ink/75 hover:text-accent", on: "text-accent", pill: "border-ink/10 bg-white/60" };

  return (
    <header
      className={`${home ? "fixed" : "sticky"} top-0 z-50 w-full transition-[background-color,border-color,box-shadow] duration-500 ${
        dark ? "border-b border-transparent bg-transparent" : `border-b bg-[#f7f3ec] ${scrolled ? "border-gold/40 shadow-[0_8px_30px_-18px_rgba(26,23,20,0.35)]" : "border-ink/[0.07]"}`
      }`}
    >
      <nav className="mx-auto grid h-20 max-w-7xl grid-cols-[1fr_auto] items-center gap-6 px-6 md:h-24 md:px-12 lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label={`${name} home`} className="relative h-14 w-14 shrink-0 justify-self-start transition-opacity duration-300 hover:opacity-85 md:h-16 md:w-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt={name} width={640} height={640} className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${dark ? "opacity-0" : "opacity-100"}`} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoLight} alt="" aria-hidden width={640} height={640} className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${dark ? "opacity-100" : "opacity-0"}`} />
        </Link>

        <ul className={`hidden items-center gap-1 whitespace-nowrap rounded-full border p-1.5 backdrop-blur-md transition-colors duration-500 lg:flex ${tone.pill}`}>
          {nav.map((item) =>
            item.submenu ? (
              <li key={item.label} className="group relative">
                <button
                  type="button"
                  className={`flex items-center gap-1 rounded-full px-4 py-2 text-[13px] tracking-wide transition-colors ${item.submenu.some((s) => active(s.href)) ? tone.on : tone.link}`}
                  aria-haspopup="true"
                >
                  {item.label}
                  <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" />
                </button>
                <div className="pointer-events-none absolute left-1/2 top-full -translate-x-1/2 translate-y-[-8px] pt-3 opacity-0 transition-all duration-200 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="min-w-[200px] rounded-2xl border border-ink/10 bg-[#fbf8f3] p-2 shadow-xl">
                    {item.submenu.map((s) => (
                      <Link
                        key={s.href + s.label}
                        href={s.href}
                        className="block rounded-xl px-4 py-2.5 text-sm text-ink/80 transition-colors hover:bg-ink/5 hover:text-accent"
                      >
                        {s.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            ) : (
              <li key={item.label}>
                <Link
                  href={item.href}
                  aria-current={active(item.href) ? "page" : undefined}
                  className={`block rounded-full px-4 py-2 text-[13px] tracking-wide transition-colors ${
                    active(item.href) ? `${tone.on} ${dark ? "bg-white/10" : "bg-ink/[0.05]"}` : tone.link
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ),
          )}
        </ul>

        <div className="flex items-center gap-3 justify-self-end">
          <a
            href={enquire}
            target="_blank"
            rel="noopener noreferrer"
            className={`group hidden items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 text-[13px] font-medium transition-colors duration-300 sm:inline-flex ${
              dark ? "bg-[#f6f1e7] text-ink hover:bg-gold-light" : "bg-ink text-[#f6f1e7] hover:bg-accent"
            }`}
          >
            Enquire
            <span className={`flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-500 group-hover:rotate-45 ${dark ? "bg-ink text-[#f6f1e7]" : "bg-gold-light text-ink"}`}>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
              dark ? "border-white/30 text-white hover:border-gold-light hover:text-gold-light" : "border-ink/20 text-ink/80 hover:border-accent hover:text-accent"
            }`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <Close className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Full-screen menu below lg (sits behind the bar, above the page) */}
      <div
        className={`fixed inset-0 -z-10 overflow-y-auto bg-[#f7f3ec] pt-20 transition-all duration-300 md:pt-24 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <ul className="mx-auto flex max-w-7xl flex-col px-6 py-6 md:px-12">
          {nav.map((item, i) => (
            <li
              key={item.label}
              className="border-b border-ink/10 transition-all duration-500"
              style={{ transitionDelay: open ? `${i * 40}ms` : "0ms", opacity: open ? 1 : 0, transform: open ? "none" : "translateY(8px)" }}
            >
              {item.submenu ? (
                <>
                  <button
                    type="button"
                    onClick={() => setOpenSub((s) => (s === item.label ? null : item.label))}
                    className="flex w-full items-center justify-between py-4 text-left font-display text-2xl font-light text-ink/85"
                    aria-expanded={openSub === item.label}
                  >
                    {item.label}
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSub === item.label ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`grid transition-all duration-300 ${openSub === item.label ? "grid-rows-[1fr] pb-3" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      {item.submenu.map((s) => (
                        <Link key={s.href + s.label} href={s.href} className="block py-2 pl-4 text-sm text-ink/60 hover:text-accent">
                          {s.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <Link href={item.href} className={`block py-4 font-display text-2xl font-light ${active(item.href) ? "text-accent" : "text-ink/85"}`}>
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <div className="px-6 pb-10 sm:hidden">
          <a href={enquire} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-sm font-medium text-[#f6f1e7]">
            Enquire on WhatsApp <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
