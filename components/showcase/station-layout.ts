import type { StationObjectId } from "@/lib/workstation-data";
import type { Vec3 } from "./layout";

/**
 * Workstation in the PC's own frame, at the same scale (10 units = 1 m). The PC never
 * moves: the desk rises under it. The chair stands at +X and faces -X.
 */
export const DESK_TOP_Y = -2.245;
const DESK_HEIGHT = 7.38;
export const STUDIO_FLOOR_Y = DESK_TOP_Y - DESK_HEIGHT;

export const STATION_ITEM_IDS = [
  "desk",
  "monitor",
  "mousepad",
  "keyboard",
  "mouse",
  "speakerLeft",
  "speakerRight",
  "lamp",
  "headphones",
  "chair",
] as const;
export type StationItemId = (typeof STATION_ITEM_IDS)[number];

export interface StationPlacement {
  model: string;
  position: Vec3;
  rotationY: number;
  /** Offset from the final place where the object waits outside the frame. */
  from: Vec3;
  /** Extra turn that settles while the object travels. */
  spin: number;
}

const PAD_THICKNESS = 0.03;

/** The chair moves in two steps, see `CHAIR`. */
export const STATION_ITEMS: Readonly<Record<Exclude<StationItemId, "chair">, StationPlacement>> = {
  desk: {
    model: "desk",
    position: [0.55, STUDIO_FLOOR_Y, -6.4],
    rotationY: 0,
    from: [0, -15, 0],
    spin: 0,
  },
  monitor: {
    model: "monitor",
    position: [-1.5, DESK_TOP_Y, -7],
    rotationY: 0,
    from: [-3, 16, -4],
    spin: -0.5,
  },
  mousepad: {
    model: "mousepad",
    position: [2.45, DESK_TOP_Y, -8.1],
    rotationY: 0,
    from: [16, 3, -12],
    spin: 0.4,
  },
  keyboard: {
    model: "keyboard",
    position: [2.35, DESK_TOP_Y + PAD_THICKNESS, -6.5],
    rotationY: 0,
    from: [17, 6, 4],
    spin: 0.9,
  },
  mouse: {
    model: "mouse",
    position: [2.5, DESK_TOP_Y + PAD_THICKNESS, -9.7],
    rotationY: 0,
    from: [16, 5, -14],
    spin: -1.2,
  },
  speakerLeft: {
    model: "speaker",
    position: [-1.9, DESK_TOP_Y, -2.35],
    rotationY: 0.3,
    from: [-8, 14, 6],
    spin: 0.8,
  },
  speakerRight: {
    model: "speaker",
    position: [-1.9, DESK_TOP_Y, -11.65],
    rotationY: -0.3,
    from: [-6, 14, -12],
    spin: -0.8,
  },
  lamp: {
    model: "lamp",
    position: [-0.7, DESK_TOP_Y, -13.45],
    rotationY: 0.1,
    from: [4, 14, -16],
    spin: 1,
  },
  headphones: {
    model: "headphones",
    position: [2.6, DESK_TOP_Y, -2.5],
    rotationY: 0.5,
    from: [14, 8, 12],
    spin: 1.4,
  },
};

/** Yaw that turns a model facing +Z towards the desk. */
export const FACE_DESK = -Math.PI / 2;

export const CHAIR = {
  /** Seat centre right after it rolled in, and in its final place. */
  pulledOut: [10.95, -7] as const,
  atDesk: [6.75, -7] as const,
  /** Where it rolls in from. */
  from: [6, -24] as const,
  spin: -2.2,
};

/** Wall behind the workstation, turned towards the final camera. */
export const WALL = {
  yaw: 0.8,
  distance: 14.5,
  signHeight: 8.5,
  /** Sign centre along the wall, measured from the foot of the perpendicular. */
  signOffset: { landscape: 3.2, portrait: 7.4 },
  signWidth: 25,
};

export interface StationShot {
  azimuth: number;
  elevation: number;
  /** World area that has to stay in frame. */
  width: number;
  height: number;
  target: Vec3;
}

type ShotList = readonly StationShot[];

const LANDSCAPE_SHOTS: ShotList = [
  { azimuth: 0.6, elevation: 0.13, width: 12, height: 8.6, target: [0, 0.1, 0] },
  { azimuth: 0.6, elevation: 0.3, width: 21, height: 13, target: [0.2, -0.4, -5.6] },
  { azimuth: 0.78, elevation: 0.15, width: 31, height: 24.5, target: [4.6, -0.9, -7.4] },
  { azimuth: 0.3, elevation: 0.1, width: 22, height: 14.5, target: [3.4, -0.6, -6.5] },
  { azimuth: 0.64, elevation: 0.06, width: 32, height: 27.5, target: [0.4, 0.8, -5] },
];

const PORTRAIT_SHOTS: ShotList = [
  { azimuth: 0.6, elevation: 0.13, width: 6, height: 10, target: [0, 0.2, 0] },
  { azimuth: 0.75, elevation: 0.36, width: 13.5, height: 16, target: [0.4, -0.9, -6] },
  { azimuth: 0.84, elevation: 0.2, width: 18.5, height: 26, target: [4, -2.4, -7] },
  { azimuth: 0.4, elevation: 0.12, width: 14, height: 20, target: [4.4, -1.8, -6.8] },
  { azimuth: 0.7, elevation: 0.08, width: 19, height: 31, target: [2.9, -0.4, -6.7] },
];

export function getStationShots(aspect: number): ShotList {
  return aspect < 1 ? PORTRAIT_SHOTS : LANDSCAPE_SHOTS;
}

export interface StationCallout {
  pin: Vec3;
  /** Label offset from the pin, as a fraction of the viewport. */
  landscape: readonly [number, number];
  portrait: readonly [number, number];
}

export const STATION_CALLOUTS: Readonly<Record<StationObjectId, StationCallout>> = {
  case: { pin: [1.9, 1.6, 1], landscape: [0.14, -0.12], portrait: [0.1, -0.2] },
  desk: { pin: [4.2, DESK_TOP_Y - 0.15, -1.5], landscape: [0.1, 0.16], portrait: [0.08, 0.14] },
  monitor: { pin: [-1.4, 2.9, -8.6], landscape: [0.12, -0.12], portrait: [0.1, -0.12] },
  keyboard: { pin: [3, DESK_TOP_Y + 0.25, -5], landscape: [-0.1, 0.24], portrait: [-0.22, 0.12] },
  mouse: { pin: [2.9, DESK_TOP_Y + 0.35, -9.7], landscape: [0.14, 0.1], portrait: [-0.06, 0.24] },
  speakers: {
    pin: [-1, DESK_TOP_Y + 2.5, -11.8],
    landscape: [0.14, -0.16],
    portrait: [0.08, -0.16],
  },
  headphones: {
    pin: [2.6, DESK_TOP_Y + 1.9, -2.5],
    landscape: [-0.05, 0.27],
    portrait: [-0.04, 0.2],
  },
  chair: { pin: [11.6, 1.6, -8.4], landscape: [-0.06, -0.15], portrait: [-0.05, -0.14] },
};
