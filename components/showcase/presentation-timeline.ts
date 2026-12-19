import { PRODUCT_IDS } from "@/lib/presentation-data";
import { rig } from "./rig";
import { STATION_ITEM_IDS } from "./station-layout";
import { STATION_MARK } from "./station-timeline";

const PRODUCT_SPAN = 15;
const PRODUCTS_START = STATION_MARK.end + 24;
const PRODUCTS_END = PRODUCTS_START + PRODUCT_IDS.length * PRODUCT_SPAN;

/** Timeline marks of the last chapter: products, then the team. */
export const PRESENTATION_MARK = {
  clear: STATION_MARK.end + 2,
  products: PRODUCTS_START,
  team: PRODUCTS_END,
  end: PRODUCTS_END + 36,
} as const;

/** The next product is on its way while the previous one is still leaving. */
const ENTER = 7;
const LEAVE = 6;
const TEXT_FADE = 2.5;

/** Clears the studio, lets the presenter show the products and ends with the team. */
export function addPresentationTimeline(timeline: gsap.core.Timeline) {
  const { station, show } = rig;
  const { clear, products, team, end } = PRESENTATION_MARK;

  timeline
    .to(station, { sign: 0, duration: 8 }, clear)
    .to(show, { stage: 1, duration: 22, ease: "power2.inOut" }, clear)
    .to(station, { room: 0, duration: 12, ease: "sine.inOut" }, clear + 9);
  [...STATION_ITEM_IDS].reverse().forEach((id, index) => {
    timeline.to(station.items, { [id]: 0, duration: 9, ease: "power2.in" }, clear + index * 0.3);
  });

  timeline
    .fromTo(
      "[data-presenter]",
      { autoAlpha: 0, xPercent: -10, scale: 0.94 },
      { autoAlpha: 1, xPercent: 0, scale: 1, duration: 10, ease: "power2.out" },
      clear + 15,
    )
    .fromTo("[data-presenter-lights]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 10 }, clear + 17)
    // The wall lights drift against each other for the whole chapter, which gives it depth.
    .fromTo("[data-tubes=far]", { xPercent: 3 }, { xPercent: -3, duration: team - clear }, clear)
    .fromTo("[data-tubes=near]", { xPercent: 9 }, { xPercent: -9, duration: team - clear }, clear)
    .to(show, { swing: 1, duration: team - products }, products);

  PRODUCT_IDS.forEach((id, index) => {
    const from = products + index * PRODUCT_SPAN;
    const to = from + PRODUCT_SPAN;
    // The PC is already on stage: it is the one the visitor has just seen being built.
    if (index > 0) {
      timeline.to(show.items, { [id]: 1, duration: ENTER, ease: "power3.out" }, from - 3);
    }
    // He leans in a little and his light comes up for every new product.
    timeline
      .to("[data-presenter-lean]", { x: 8, scale: 1.02, duration: 5, ease: "sine.inOut" }, from - 1)
      .to("[data-presenter-lean]", { x: 0, scale: 1, duration: 6, ease: "sine.inOut" }, to - 8)
      .to("[data-presenter-glow]", { opacity: 1, duration: 5, ease: "sine.inOut" }, from - 1)
      .to("[data-presenter-glow]", { opacity: 0.6, duration: 6, ease: "sine.inOut" }, to - 8)
      .to(show.items, { [id]: 2, duration: LEAVE, ease: "power2.in" }, to - LEAVE)
      .fromTo(
        `[data-product="${id}"]`,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: TEXT_FADE, ease: "power2.out" },
        from,
      )
      .to(
        `[data-product="${id}"]`,
        { autoAlpha: 0, y: -24, duration: TEXT_FADE, ease: "power2.in" },
        to - TEXT_FADE - 0.5,
      );
  });

  timeline
    .to(
      "[data-presenter]",
      { autoAlpha: 0, xPercent: -10, scale: 0.94, duration: 7, ease: "power1.in" },
      team,
    )
    .to("[data-presenter-lights]", { autoAlpha: 0, duration: 9 }, team)
    .fromTo(
      "[data-team-heading]",
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, duration: 7, ease: "power2.out" },
      team + 5,
    )
    .fromTo(
      "[data-team-member]",
      { autoAlpha: 0, yPercent: 12 },
      { autoAlpha: 1, yPercent: 0, duration: 9, stagger: 2.5, ease: "power2.out" },
      team + 4,
    )
    .to({}, { duration: 0.1 }, end - 0.1);
}
