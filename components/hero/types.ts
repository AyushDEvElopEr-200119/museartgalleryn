export type Slide = { eyebrow: string; title: string; text: string; label: string; cta: { label: string; href: string }; images: string[];
  /** Width ÷ height of each image; when given, a pair slide's cards take these shapes instead of cropping. */
  aspects?: number[] };
