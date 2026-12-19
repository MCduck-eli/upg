import { COMPONENT_IDS, type ComponentId } from "@/lib/components-data";
import { PRODUCT_IDS, type ProductId } from "@/lib/presentation-data";
import { STATION_OBJECTS, type StationObjectId } from "@/lib/workstation-data";
import { STATION_ITEM_IDS, type StationItemId } from "./station-layout";

/**
 * Scroll-driven scene state. GSAP writes it, the render loop reads it.
 * It lives outside React on purpose: it changes every frame and must not re-render the tree.
 */
export interface Rig {
  /** 0 = hero framing, 1 = close to the glass. */
  approach: number;
  /** 0 = glass closed, 1 = glass removed. */
  glass: number;
  /** 0 = close framing, 1 = full exploded framing. */
  spread: number;
  /** 0 = case in place, 1 = case moved back to make room for the parts. */
  recede: number;
  /** Callout visibility. */
  labels: number;
  /** True from the exploded view onwards: the hero floor stays away during the reassembly. */
  rebuilt: boolean;
  parts: Record<ComponentId, number>;
  station: StationRig;
  show: ShowRig;
}

/** Last chapter: the founder presents the products. */
export interface ShowRig {
  /** 0 = workstation framing, 1 = product framing. */
  stage: number;
  /** Camera swing over the whole product list. */
  swing: number;
  /** 0 = waiting, 1 = presented, 2 = gone. */
  items: Record<ProductId, number>;
}

/** Second half of the story: the assembled PC becomes a workstation. */
export interface StationRig {
  /** 0 = PC framing, 1 = the workstation shots drive the camera and the lights. */
  stage: number;
  /** Position in the shot list, with fractions between two shots. */
  journey: number;
  /** Visibility of the studio wall and floor. */
  room: number;
  /** Backlight of the logo sign. */
  sign: number;
  /** 0 = off stage, 1 = in place. */
  items: Record<StationItemId, number>;
  labels: Record<StationObjectId, number>;
  /** 0 = chair pulled out, 1 = chair at the desk. */
  roll: number;
}

function zeros<Id extends string>(ids: readonly Id[]): Record<Id, number> {
  return Object.fromEntries(ids.map((id) => [id, 0])) as Record<Id, number>;
}

export const rig: Rig = {
  approach: 0,
  glass: 0,
  spread: 0,
  recede: 0,
  labels: 0,
  rebuilt: false,
  parts: zeros(COMPONENT_IDS),
  station: {
    stage: 0,
    journey: 0,
    room: 0,
    sign: 0,
    items: zeros(STATION_ITEM_IDS),
    labels: zeros(STATION_OBJECTS.map(({ id }) => id)),
    roll: 0,
  },
  show: {
    stage: 0,
    swing: 0,
    items: { ...zeros(PRODUCT_IDS), pc: 1 },
  },
};

/** World distance the case travels back, together with everything still mounted in it. */
export const RECEDE_DEPTH = 2.6;

/** Above this value parts are laid out and can be hovered and clicked. */
export const INTERACTIVE_AT = 0.6;

export function isInteractive(): boolean {
  return rig.labels > INTERACTIVE_AT;
}
