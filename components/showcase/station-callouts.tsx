"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject } from "react";
import { MathUtils, Vector3, type Camera } from "three";
import { STATION_OBJECTS, type StationObjectId } from "@/lib/workstation-data";
import type { CalloutElements } from "./callouts";
import { rig } from "./rig";
import { STATION_CALLOUTS } from "./station-layout";

export type StationCalloutRefs = Record<StationObjectId, CalloutElements>;

export function createStationCalloutRefs(): StationCalloutRefs {
  const entries = STATION_OBJECTS.map(
    ({ id }) => [id, { label: null, line: null, dot: null }] as const,
  );
  return Object.fromEntries(entries) as StationCalloutRefs;
}

const EDGE_MARGIN = 16;
const HEADER_HEIGHT = 84;
const RAIL_HEIGHT = 72;

const pin = new Vector3();

/** Pins the workstation names to the projected objects. Runs inside the canvas. */
export function StationCalloutProjector({ refs }: { refs: RefObject<StationCalloutRefs> }) {
  useFrame(({ camera, size }) => {
    for (const { id } of STATION_OBJECTS) placeCallout(id, refs.current[id], camera, size);
  });
  return null;
}

function placeCallout(
  id: StationObjectId,
  { label, line, dot }: CalloutElements,
  camera: Camera,
  size: { width: number; height: number },
) {
  if (!label || !line || !dot) return;
  const reveal = rig.station.labels[id];
  label.style.visibility = reveal > 0.02 ? "visible" : "hidden";
  dot.style.opacity = String(reveal);
  line.style.strokeDashoffset = String(1 - reveal);
  if (reveal <= 0.02) return;

  const callout = STATION_CALLOUTS[id];
  pin.set(...callout.pin).project(camera);
  const pinX = ((pin.x + 1) / 2) * size.width;
  const pinY = ((1 - pin.y) / 2) * size.height;
  const [offsetX, offsetY] = size.width < size.height ? callout.portrait : callout.landscape;
  const toRight = offsetX >= 0;
  const { offsetWidth, offsetHeight } = label;
  const anchorX = pinX + offsetX * size.width;
  const left = MathUtils.clamp(
    toRight ? anchorX : anchorX - offsetWidth,
    EDGE_MARGIN,
    size.width - EDGE_MARGIN - offsetWidth,
  );
  const middle = MathUtils.clamp(
    pinY + offsetY * size.height,
    HEADER_HEIGHT + offsetHeight / 2,
    size.height - RAIL_HEIGHT - offsetHeight / 2,
  );
  const edge = toRight ? left : left + offsetWidth;

  label.style.transform = `translate3d(${left}px, ${middle - offsetHeight / 2}px, 0)`;
  label.style.opacity = String(MathUtils.smoothstep(reveal, 0.4, 1));
  const overLabel = pinX > left && pinX < left + offsetWidth;
  line.setAttribute(
    "d",
    overLabel
      ? `M${pinX} ${pinY} L${pinX} ${middle - (Math.sign(middle - pinY) * offsetHeight) / 2}`
      : `M${pinX} ${pinY} L${edge + (pinX - edge) * 0.35} ${middle} L${edge} ${middle}`,
  );
  dot.setAttribute("cx", String(pinX));
  dot.setAttribute("cy", String(pinY));
}

/** DOM half of the callouts. It renders once; the projector moves it. */
export function StationCallouts({
  onElement,
}: {
  onElement: (id: StationObjectId, element: Partial<CalloutElements>) => void;
}) {
  return (
    <>
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
        {STATION_OBJECTS.map(({ id }) => (
          <g key={id}>
            <path
              ref={(node) => {
                onElement(id, { line: node });
              }}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
              fill="none"
              stroke="#FF168C"
              strokeOpacity={0.85}
            />
            <circle
              ref={(node) => {
                onElement(id, { dot: node });
              }}
              r={3.5}
              opacity={0}
              fill="#FF168C"
            />
          </g>
        ))}
      </svg>
      {STATION_OBJECTS.map(({ id, name }) => (
        <p
          key={id}
          data-station-label
          ref={(node) => {
            onElement(id, { label: node });
          }}
          className="font-wide pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap border border-pink/45 bg-ink/80 px-3 py-2 text-[12px] font-semibold leading-none text-white md:px-4 md:py-2.5 md:text-[15px]"
        >
          {name}
        </p>
      ))}
    </>
  );
}
