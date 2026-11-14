"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Close, Menu } from "./icons";

type Item = { label: string; href: string; submenu?: { label: string; href: string }[] };

export default function Header({ nav, logo, name }: { nav: Item[]; logo: string; name: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setOpenSub(null);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b backdrop-blur-xl transition-colors duration-300 ${
        scrolled ? "border-border/70 bg-background/85" : "border-transparent bg-background/70"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:h-20">
        <Link href="/" aria-label={`${name} home`} className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt={name} className="h-10 w-auto rounded-sm md:h-12" />
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {nav.map((item) =>
            item.submenu ? (
              <li key={item.label} className="group relative">
                <button
                  type="button"
                  className={`flex items-center gap-1 text-sm tracking-wide transition-colors hover:text-accent ${
                    item.submenu.some((s) => active(s.href)) ? "text-accent" : "text-text-secondary"
                  }`}
                  aria-haspopup="true"
                >
                  {item.label}
                  <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" />
                </button>
                <div className="pointer-events-none absolute left-0 top-full translate-y-[-8px] pt-2 opacity-0 transition-all duration-200 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="min-w-[180px] rounded-lg border border-border bg-surface/95 p-2 shadow-xl backdrop-blur-md">
                    {item.submenu.map((s) => (
                      <Link
                        key={s.href + s.label}
                        href={s.href}
                        className="block rounded-md px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-surface-alt hover:text-accent"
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
                  className={`relative text-sm tracking-wide transition-colors hover:text-accent ${active(item.href) ? "text-accent" : "text-text-secondary"}`}
                >
                  {item.label}
                </Link>
              </li>
            ),
          )}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent hover:text-accent lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <Close className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      <div
        className={`fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-background transition-all duration-300 md:top-20 lg:hidden ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <ul className="mx-auto flex max-w-7xl flex-col px-6 py-6">
          {nav.map((item, i) => (
            <li
              key={item.label}
              className="border-b border-border transition-all duration-500"
              style={{ transitionDelay: open ? `${i * 40}ms` : "0ms", opacity: open ? 1 : 0, transform: open ? "none" : "translateY(8px)" }}
            >
              {item.submenu ? (
                <>
                  <button
                    type="button"
                    onClick={() => setOpenSub((s) => (s === item.label ? null : item.label))}
                    className="flex w-full items-center justify-between py-4 text-left text-lg font-light text-foreground"
                    aria-expanded={openSub === item.label}
                  >
                    {item.label}
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSub === item.label ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`grid transition-all duration-300 ${openSub === item.label ? "grid-rows-[1fr] pb-3" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      {item.submenu.map((s) => (
                        <Link key={s.href + s.label} href={s.href} className="block py-2 pl-4 text-sm text-text-secondary hover:text-accent">
                          {s.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <Link href={item.href} className={`block py-4 text-lg font-light ${active(item.href) ? "text-accent" : "text-foreground"}`}>
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
