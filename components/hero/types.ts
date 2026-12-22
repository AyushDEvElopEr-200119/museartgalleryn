export type Slide = { eyebrow: string; title: string; text: string; label: string; cta: { label: string; href: string }; images: string[];
  /** Width ÷ height of each image; when given, a pair slide's cards take these shapes instead of cropping. */
  aspects?: number[];
  /** CSS object-position for the first image, so a crop keeps its subject (a sitter's head) in frame. */
  focus?: string };
