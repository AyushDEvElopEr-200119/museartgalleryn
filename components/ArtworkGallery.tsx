"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/** Main artwork image with thumbnails; the main image cross-fades on change. */
export default function ArtworkGallery({ images, title }: { images: { src: string; thumb: string }[]; title: string }) {
  const [active, setActive] = useState(0);
  const main = useRef<HTMLImageElement>(null);
  useGSAP(() => {
    gsap.fromTo(main.current, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.7, ease: "power2.out" });
  }, { dependencies: [active] });
  const img = images[active];
  return (
    <div>
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-surface-alt md:aspect-square">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={main} key={img.src} src={img.src} alt={title} className="h-full w-full object-contain" />
        ) : (
          <span className="text-sm text-text-muted">No image</span>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((im, i) => (
            <button
              key={im.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === active}
              className={`h-20 w-20 overflow-hidden rounded-lg border-2 transition-all ${i === active ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.thumb} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
