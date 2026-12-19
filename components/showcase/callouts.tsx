"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { MathUtils, Vector3 } from "three";
import { COMPONENT_LIST, type ComponentId } from "@/lib/components-data";
import { getExplodedLayout } from "./layout";
import { rig } from "./rig";

export interface CalloutElements {
  label: HTMLElement | null;
  line: SVGPathElement | null;
  dot: SVGCircleElement | null;
}

export type CalloutRefs = Record<ComponentId, CalloutElements>;

// Reused every frame to avoid allocations in the render loop.
const pin = new Vector3();
const label = new Vector3();

/** Runs inside the canvas and pins the DOM callouts to the projected part positions. */
export function CalloutProjector({
  refs,
  hidden,
}: {
  refs: RefObject<CalloutRefs>;
  hidden: boolean;
}) {
  const fade = useRef(0);

  useFrame(({ camera, size }, delta) => {
    const layout = getExplodedLayout(size.width / size.height);
    fade.current = MathUtils.damp(fade.current, hidden ? 0 : 1, 9, delta);

    COMPONENT_LIST.forEach(({ id }, index) => {
      const element = refs.current[id];
      if (!element.label || !element.line || !element.dot) return;
      const part = layout.parts[id];
      const [x, y, z] = part.position;

      // Callouts draw one after another while the scroll progresses.
      const start = (index / COMPONENT_LIST.length) * 0.5;
      const reveal = MathUtils.clamp((rig.labels - start) / 0.5, 0, 1);
      const opacity = reveal * fade.current;

      const [pinOffsetX, pinOffsetY] = part.pin ?? [0, 0];
      pin.set(x + pinOffsetX, y + pinOffsetY, z).project(camera);
      label.set(x + part.label[0], y + part.label[1], z).project(camera);
      const pinX = ((pin.x + 1) / 2) * size.width;
      const pinY = ((1 - pin.y) / 2) * size.height;
      const labelX = ((label.x + 1) / 2) * size.width;
      const labelY = ((1 - label.y) / 2) * size.height;

      element.label.style.transform = `translate3d(${labelX}px, ${labelY}px, 0)`;
      element.label.style.opacity = String(MathUtils.smoothstep(opacity, 0.5, 1));
      element.label.style.visibility = opacity > 0.05 ? "visible" : "hidden";
      element.line.setAttribute(
        "d",
        `M${pinX} ${pinY} L${labelX + (pinX - labelX) * 0.55} ${labelY} L${labelX} ${labelY}`,
      );
      element.line.style.strokeDashoffset = String(1 - opacity);
      element.dot.setAttribute("cx", String(pinX));
      element.dot.setAttribute("cy", String(pinY));
      element.dot.style.opacity = String(opacity);
    });
  });

  return null;
}
