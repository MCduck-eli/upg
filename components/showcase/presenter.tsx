"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef } from "react";
import desk from "@/public/team/ceo-desk.webp";
import ceo from "@/public/team/ceo-presenter.webp";

gsap.registerPlugin(useGSAP);

/** Light tubes of the UPGRADE studio wall: [x, y, length, depth], all at the same angle. */
const LIGHT_TUBES = [
  [8, 40, 30, "far"],
  [27, 10, 34, "far"],
  [58, 4, 26, "far"],
  [66, 34, 20, "far"],
  [-4, 62, 38, "near"],
  [40, 30, 30, "near"],
  [72, 56, 24, "near"],
] as const;

/** How far the layers follow the pointer, in pixels: closer layers move more. */
const DEPTH = { far: 6, near: 14, person: 9 } as const;
type Depth = keyof typeof DEPTH;

const isDepth = (value: string | undefined): value is Depth => !!value && value in DEPTH;

/**
 * Official photograph of the CEO. It sits behind the transparent canvas, so the 3D products pass in
 * front of him. The photo itself is never altered: only its layers (light, person, desk) move.
 */
export function Presenter() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const layers = gsap.utils.toArray<HTMLElement>("[data-depth]").flatMap((element) => {
          const depth = element.dataset.depth;
          if (!isDepth(depth)) return [];
          const options = { duration: 1.1, ease: "power3.out" };
          return {
            reach: DEPTH[depth],
            x: gsap.quickTo(element, "x", options),
            y: gsap.quickTo(element, "y", options),
          };
        });
        const follow = ({ clientX, clientY }: PointerEvent) => {
          const x = clientX / window.innerWidth - 0.5;
          const y = clientY / window.innerHeight - 0.5;
          for (const layer of layers) {
            layer.x(-x * 2 * layer.reach);
            layer.y(-y * layer.reach);
          }
        };
        window.addEventListener("pointermove", follow, { passive: true });
        return () => window.removeEventListener("pointermove", follow);
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="pointer-events-none absolute inset-0">
      <div data-presenter-lights className="invisible absolute inset-0">
        <TubeLayer depth="far" />
        <TubeLayer depth="near" />
      </div>
      <div data-presenter className="presenter invisible absolute bottom-0">
        <div data-presenter-glow className="presenter-glow absolute" />
        <div data-depth="person" className="relative">
          <div data-presenter-lean>
            <Image
              src={ceo}
              alt="UPGRADE rahbari Shaxzod Qosimov mahsulotlarni taqdim etmoqda"
              unoptimized
              className="presenter-person h-auto w-full"
            />
            <Image src={desk} alt="" unoptimized className="absolute inset-0 h-auto w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TubeLayer({ depth }: { depth: "far" | "near" }) {
  return (
    <div data-depth={depth} className="absolute inset-0">
      <div data-tubes={depth} className={`light-tubes light-tubes-${depth} absolute`}>
        {LIGHT_TUBES.filter(([, , , layer]) => layer === depth).map(([x, y, length]) => (
          <span key={`${x}-${y}`} style={{ left: `${x}%`, top: `${y}%`, width: `${length}%` }} />
        ))}
      </div>
    </div>
  );
}
