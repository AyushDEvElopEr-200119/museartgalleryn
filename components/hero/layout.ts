// Card sizes, resting positions and colours for the desktop hero.
import type { Slide } from "./types";

/** A slide with more than two images is shown as a strip of tall tiles; otherwise as a pair of cards. */
export const isStrip = (s: Slide) => s.images.length > 2;

// Pair slides alternate between these two arrangements.
const PAIR_SIZES = [
  [
    { width: "min(36vw, 520px)", height: "min(90%, 750px)" },
    { width: "min(34vw, 490px)", height: "min(86%, 700px)" },
  ],
  [
    { width: "min(38vw, 550px)", height: "min(84%, 780px)" },
    { width: "min(38vw, 550px)", height: "min(92%, 800px)" },
  ],
];

// Resting offsets from the centre of the stage: x as a fraction of the viewport width, y of the stage height.
const PAIR_POSITIONS = [
  [
    { x: -0.21, y: -0.03 },
    { x: 0.19, y: 0.05 },
  ],
  [
    { x: 0.18, y: 0.03 },
    { x: -0.2, y: 0 },
  ],
];

const TILE_COLORS = ["#c8b8a8", "#b0a292", "#c4b4a4", "#a89888", "#c0b0a0"];

/** How many pair slides come before slide `i`; decides which arrangement it uses. */
const pairVariant = (slides: Slide[], i: number) => slides.slice(0, i).filter((s) => !isStrip(s)).length % 2;

export function cardStyle(slides: Slide[], i: number, j: number) {
  if (!isStrip(slides[i])) {
    const aspect = slides[i].aspects?.[j];
    if (!aspect) return PAIR_SIZES[pairVariant(slides, i)][j];
    // as tall as the stage allows (cqh), without growing wider than half the screen
    const height = `min(86cqh, ${+(38 / aspect).toFixed(2)}vw, ${Math.round(640 / aspect)}px)`;
    return { height, width: `calc(${height} * ${aspect})` };
  }
  // Five tiles are 19.2vw each; other counts share the same total width.
  const count = slides[i].images.length;
  return {
    width: `min(${+(96 / count).toFixed(2)}vw, 340px)`,
    height: "min(88%, 720px)",
    backgroundColor: TILE_COLORS[j % TILE_COLORS.length],
  };
}

/** Resting x/y in pixels for every card on slide `i`. */
export function restPositions(slides: Slide[], i: number, tileWidth: number, stageHeight: number) {
  const vw = window.innerWidth;
  if (!isStrip(slides[i])) return PAIR_POSITIONS[pairVariant(slides, i)].map((p) => ({ x: p.x * vw, y: p.y * stageHeight }));
  const count = slides[i].images.length;
  const gap = 0.004 * vw;
  const first = -(count * tileWidth + (count - 1) * gap) / 2 + tileWidth / 2;
  return slides[i].images.map((_, j) => ({ x: first + j * (tileWidth + gap), y: (j % 2 ? 0.04 : -0.04) * stageHeight }));
}

/** Backdrop images: two halves for pair slides (swapped on every other one), one full image for strips. */
export function backdrop(slides: Slide[], i: number) {
  const { images } = slides[i];
  if (isStrip(slides[i]) || images.length < 2) return [images[0]];
  return pairVariant(slides, i) ? [images[1], images[0]] : [images[0], images[1]];
}

const DOT_MIDS = ["#e07a5a", "#d4a055", "#a89880"];
/** Dot colour for palette entry `k`: only the second entry is tinted, with a tint set by the current slide. */
export const dotTint = (active: number, k: number) => (k === 1 ? DOT_MIDS[active % DOT_MIDS.length] : "#ffffff");

// With three slides the dots trade places as the active one travels down the rail.
const DOT_SLOTS = [
  [0, 1, 2],
  [1, 0, 2],
  [1, 2, 0],
];
/** Vertical slot of dot element `dot` while slide `active` is showing. */
export const dotSlot = (count: number, active: number, dot: number) => (count === 3 ? DOT_SLOTS[active][dot] : dot);
