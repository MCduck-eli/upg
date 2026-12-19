import type { ComponentId } from "@/lib/components-data";
import { RECEDE_DEPTH } from "./rig";

/**
 * Shared scene frame: +X is the front of the case, +Y is up, +Z is the glass side.
 * Every GLB in /public/models is already centred and oriented in this frame, so
 * `ASSEMBLED` alone is enough to rebuild the working PC.
 */
export type Vec3 = readonly [number, number, number];

interface Placement {
  position: Vec3;
  rotation: Vec3;
  scale: number;
}

export interface ExplodedPlacement extends Placement {
  /** Where the callout line touches the part, relative to its centre. */
  pin?: readonly [number, number];
  /** Label position relative to the part centre, in world units. */
  label: readonly [number, number];
}

export interface ExplodedLayout {
  /** World size the camera has to fit. */
  width: number;
  height: number;
  parts: Readonly<Record<ComponentId, ExplodedPlacement>>;
  focus: { position: Vec3; size: number };
}

const HALF_PI = Math.PI / 2;

export const ASSEMBLED: Readonly<Record<ComponentId, Vec3>> = {
  case: [0, 0, 0],
  motherboard: [-0.6, 0.53, -0.62],
  cpu: [-0.42, 1.06, -0.71],
  ram: [0.17, 1.08, -0.5],
  gpu: [-0.3, -0.035, -0.2],
  ssd: [-0.355, -0.62, -0.72],
  cooler: [0.243, 1.38, 0.04],
  psu: [-1.08, -1.7, 0.03],
};

/** Bounding size of every model in the assembled frame (hit areas, focus zoom, fallbacks). */
export const PART_SIZE: Readonly<Record<ComponentId, Vec3>> = {
  case: [3.95, 4.48, 2.11],
  motherboard: [2.43, 2.94, 0.35],
  cpu: [0.39, 0.39, 0.03],
  ram: [0.25, 1.28, 0.39],
  gpu: [3.12, 0.44, 1.37],
  ssd: [0.77, 0.21, 0.02],
  cooler: [2.81, 1.45, 1.7],
  psu: [1.41, 0.82, 1.47],
};

export interface FanMount {
  position: Vec3;
  rotation: Vec3;
  /** Relative to the 120 mm fan model, whose axle points along +Z. */
  scale: number;
}

/** One fan model is reused for every chassis and radiator fan. */
export const FAN_MOUNTS: Partial<Readonly<Record<ComponentId, readonly FanMount[]>>> = {
  case: [
    { position: [1.46, 0.94, 0], rotation: [0, HALF_PI, 0], scale: 1.167 },
    { position: [1.46, -0.41, 0], rotation: [0, HALF_PI, 0], scale: 1.167 },
    { position: [-1.67, 1.42, 0.2], rotation: [0, HALF_PI, 0], scale: 1 },
  ],
  cooler: [
    { position: [-0.588, 0.44, 0.206], rotation: [HALF_PI, 0, 0], scale: 1 },
    { position: [0.712, 0.44, 0.206], rotation: [HALF_PI, 0, 0], scale: 1 },
  ],
};

/** Turns parts that are mounted edge-on towards the visitor. */
const FACE_GPU: Vec3 = [-HALF_PI * 0.84, 0, 0];
const FACE_RAM: Vec3 = [-HALF_PI, 0, HALF_PI];
const FACE_PSU: Vec3 = [0.42, 0.62, 0];
const FACE_COOLER: Vec3 = [-0.3, 0.32, 0];
const FACE_CASE: Vec3 = [0.06, -0.3, 0];

const LANDSCAPE: ExplodedLayout = {
  width: 12.4,
  height: 7.2,
  parts: {
    cpu: { position: [-4.5, 1.9, 0], rotation: [-0.02, 0.36, 0], scale: 2.3, label: [-0.85, -0.68] },
    ram: { position: [-4.5, -0.05, 0], rotation: FACE_RAM, scale: 1.25, pin: [0, -0.28], label: [-0.85, -0.7] },
    ssd: { position: [-4.5, -1.9, 0], rotation: [-0.12, 0.22, 0], scale: 2.1, label: [-0.85, -0.5] },
    motherboard: { position: [-1.5, 0.3, 0.6], rotation: [0, 0.16, 0], scale: 1, label: [-1.1, -1.85] },
    case: { position: [1.75, 0.25, -RECEDE_DEPTH], rotation: FACE_CASE, scale: 0.92, label: [-1.25, -2.35] },
    cooler: { position: [4.65, 1.95, 0], rotation: FACE_COOLER, scale: 0.7, pin: [-0.5, -0.25], label: [-0.95, -0.82] },
    gpu: { position: [4.65, -0.05, 0], rotation: FACE_GPU, scale: 0.74, label: [-0.95, -0.72] },
    psu: { position: [4.65, -1.95, 0], rotation: FACE_PSU, scale: 0.72, label: [-0.95, -0.62] },
  },
  focus: { position: [-1.5, 0, 4], size: 3 },
};

const PORTRAIT: ExplodedLayout = {
  width: 5.7,
  height: 11.6,
  parts: {
    motherboard: { position: [-1.4, 3.5, 0], rotation: [0, 0.16, 0], scale: 0.72, label: [-0.95, -1.28] },
    case: { position: [1.55, 3.6, -RECEDE_DEPTH], rotation: FACE_CASE, scale: 0.56, label: [-1, -1.36] },
    cpu: { position: [-1.4, 0.95, 0], rotation: [-0.02, 0.36, 0], scale: 2.2, label: [-0.95, -0.66] },
    cooler: { position: [1.4, 0.8, 0], rotation: FACE_COOLER, scale: 0.6, pin: [-0.42, -0.22], label: [-0.9, -0.72] },
    ram: { position: [-1.4, -1.2, 0], rotation: FACE_RAM, scale: 1.25, pin: [0, -0.28], label: [-0.95, -0.7] },
    gpu: { position: [1.4, -1.2, 0], rotation: FACE_GPU, scale: 0.66, label: [-0.9, -0.66] },
    ssd: { position: [-1.4, -3.3, 0], rotation: [-0.12, 0.22, 0], scale: 2.1, label: [-0.95, -0.62] },
    psu: { position: [1.4, -3.3, 0], rotation: FACE_PSU, scale: 0.75, label: [-0.9, -0.68] },
  },
  focus: { position: [0, 2.3, 4], size: 2.9 },
};

export function getExplodedLayout(aspect: number): ExplodedLayout {
  return aspect < 1 ? PORTRAIT : LANDSCAPE;
}
