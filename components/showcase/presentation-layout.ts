import type { ProductId } from "@/lib/presentation-data";
import type { Vec3 } from "./layout";

/**
 * Products are shown in a frame that faces the presentation camera: +X is right, +Y is up and +Z
 * points at the visitor. The assembled PC stays where it is, so it needs no pose of its own.
 */
export const SHOW_AZIMUTH = 0.5;
export const SHOW_ELEVATION = 0.09;
/** The camera swings by this angle to each side while the products change. */
export const SHOW_SWING = 0.07;

export interface ShowFraming {
  /** World size that has to fit into the viewport. */
  width: number;
  height: number;
  /** Screen position of the product, as a fraction of the viewport from its centre. */
  shift: readonly [number, number];
}

const LANDSCAPE: ShowFraming = { width: 10.4, height: 8.2, shift: [0.2, 0.05] };
const PORTRAIT: ShowFraming = { width: 5.8, height: 13.4, shift: [0, 0.135] };

/** Phones held sideways: the header and the text leave little height for the product. */
const SHORT: ShowFraming = { width: 10.4, height: 11.6, shift: [0.2, 0.1] };
const SHORT_VIEWPORT = 500;

export function getShowFraming(viewport: { width: number; height: number }): ShowFraming {
  if (viewport.width < viewport.height) return PORTRAIT;
  return viewport.height <= SHORT_VIEWPORT ? SHORT : LANDSCAPE;
}

export interface ShowModel {
  source: { kind: "part" | "station"; name: string };
  /** Turns the model so that its best side faces the camera. */
  rotation: Vec3;
  /** World size of the longest side. */
  size: number;
  position?: Vec3;
}

const QUARTER = Math.PI / 2;
const part = (name: string) => ({ kind: "part", name }) as const;
const station = (name: string) => ({ kind: "station", name }) as const;

export const SHOW_MODELS: Readonly<Record<Exclude<ProductId, "pc">, readonly ShowModel[]>> = {
  gpu: [{ source: part("gpu"), rotation: [-QUARTER * 0.84, 0, 0], size: 4.9 }],
  cpu: [{ source: part("cpu"), rotation: [-0.62, -0.55, 0.16], size: 2.6 }],
  monitor: [{ source: station("monitor"), rotation: [0, -QUARTER - 0.32, 0], size: 4.7 }],
  keyboard: [{ source: station("keyboard"), rotation: [0.95, -QUARTER - 0.2, 0], size: 4.9 }],
  mouse: [{ source: station("mouse"), rotation: [0.75, -QUARTER - 0.6, 0], size: 3 }],
  headphones: [{ source: station("headphones"), rotation: [0.08, -QUARTER - 0.5, 0], size: 3.5 }],
  more: [
    {
      source: part("motherboard"),
      rotation: [0, 0.22, 0],
      size: 2.7,
      position: [-1.15, 0.8, -0.3],
    },
    { source: part("ram"), rotation: [-QUARTER, 0, QUARTER], size: 1.9, position: [1.4, 1.8, 0] },
    { source: part("ssd"), rotation: [-0.12, 0.22, 0], size: 1.8, position: [1.4, 0.9, 0.1] },
    { source: part("psu"), rotation: [0.42, 0.62, 0], size: 1.6, position: [1.35, -0.75, 0.2] },
    {
      source: station("speaker"),
      rotation: [0, -QUARTER - 0.35, 0],
      size: 1.5,
      position: [-1.1, -1.45, 0.3],
    },
  ],
};
