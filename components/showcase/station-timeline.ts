import type { StationObjectId } from "@/lib/workstation-data";
import type { ComponentId } from "@/lib/components-data";
import { rig } from "./rig";
import type { StationItemId } from "./station-layout";

/** Timeline marks of the second half. The first half ends at 100. */
export const STATION_MARK = {
  reassembly: 102,
  glass: 138,
  desk: 154,
  closing: 218,
  final: 238,
  end: 264,
} as const;

const PART_STAGGER = 2;

const ITEM_ENTRIES: ReadonlyArray<{ id: StationItemId; at: number; duration: number }> = [
  { id: "desk", at: 154, duration: 14 },
  { id: "monitor", at: 166, duration: 12 },
  { id: "mousepad", at: 174, duration: 9 },
  { id: "keyboard", at: 178, duration: 10 },
  { id: "mouse", at: 183, duration: 9 },
  { id: "speakerLeft", at: 188, duration: 10 },
  { id: "speakerRight", at: 190, duration: 10 },
  { id: "lamp", at: 193, duration: 9 },
  { id: "headphones", at: 196, duration: 9 },
  { id: "chair", at: 203, duration: 12 },
];

/** Each name stays only while its object is the news, so the frame never fills with text. */
const LABEL_WINDOWS: ReadonlyArray<{ id: StationObjectId; from: number; to: number }> = [
  { id: "case", from: 147, to: 157 },
  { id: "desk", from: 165, to: 176 },
  { id: "monitor", from: 176, to: 190 },
  { id: "keyboard", from: 186, to: 199 },
  { id: "mouse", from: 190, to: 201 },
  { id: "speakers", from: 198, to: 209 },
  { id: "headphones", from: 203, to: 212 },
  { id: "chair", from: 213, to: 222 },
];
const LABEL_FADE = 3;

/** Puts the PC back together and builds the workstation around it. */
export function addStationTimeline(
  timeline: gsap.core.Timeline,
  removalOrder: readonly ComponentId[],
) {
  const { station } = rig;

  timeline
    .to(rig, { labels: 0, duration: 6 }, STATION_MARK.reassembly)
    .to(rig, { spread: 0, duration: 32, ease: "power2.inOut" }, STATION_MARK.reassembly + 6)
    .to(rig, { recede: 0, duration: 12, ease: "power2.inOut" }, STATION_MARK.reassembly + 22);
  [...removalOrder].reverse().forEach((id, index) => {
    timeline.to(
      rig.parts,
      { [id]: 0, duration: 20, ease: "power3.inOut" },
      STATION_MARK.reassembly + 3 + index * PART_STAGGER,
    );
  });

  timeline
    .to(rig, { glass: 0, duration: 12, ease: "power2.inOut" }, STATION_MARK.glass)
    .to(station, { stage: 1, duration: 16, ease: "power2.inOut" }, STATION_MARK.glass + 2)
    .to(station, { room: 1, duration: 22, ease: "sine.inOut" }, STATION_MARK.desk);

  for (const { id, at, duration } of ITEM_ENTRIES) {
    timeline.to(station.items, { [id]: 1, duration, ease: "power3.out" }, at);
  }
  for (const { id, from, to } of LABEL_WINDOWS) {
    timeline
      .to(station.labels, { [id]: 1, duration: LABEL_FADE }, from)
      .to(station.labels, { [id]: 0, duration: LABEL_FADE }, to - LABEL_FADE);
  }

  timeline
    .to(station, { journey: 1, duration: 18, ease: "sine.inOut" }, STATION_MARK.desk)
    .to(station, { journey: 2, duration: 16, ease: "sine.inOut" }, 198)
    .to(station, { roll: 1, duration: 12, ease: "power2.inOut" }, STATION_MARK.closing + 2)
    .to(station, { journey: 3, duration: 20, ease: "sine.inOut" }, STATION_MARK.closing)
    .to(station, { journey: 4, duration: 16, ease: "sine.inOut" }, STATION_MARK.final)
    .to(station, { sign: 1, duration: 8, ease: "power2.in" }, STATION_MARK.final + 4)
    .to({}, { duration: STATION_MARK.end - STATION_MARK.final - 16 });
}
