"use client";

import DesktopHero from "./hero/DesktopHero";
import MobileHero from "./hero/MobileHero";
import type { Slide } from "./hero/types";

export type { Slide };

/**
 * Home hero. Wide screens get the card slider (one scroll gesture moves one
 * slide); phones get a self-advancing crossfade of the same artworks.
 */
export default function HeroSlider({ slides, logo }: { slides: Slide[]; logo: string }) {
  return (
    <>
      <div className="hidden md:block">
        <DesktopHero slides={slides} logo={logo} />
      </div>
      <div className="md:hidden">
        <MobileHero slides={slides} />
      </div>
    </>
  );
}
