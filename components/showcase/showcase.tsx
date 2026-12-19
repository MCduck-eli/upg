"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { EXPLODED_ANCHOR_ID, useShop } from "@/components/shop-provider";
import { COMPONENT_LIST, type ComponentId } from "@/lib/components-data";
import type { CalloutRefs } from "./callouts";
import { InfoPanel } from "./info-panel";
import { PartErrorBoundary } from "./part-error-boundary";
import { rig } from "./rig";
import {
  StationCallouts,
  createStationCalloutRefs,
  type StationCalloutRefs,
} from "./station-callouts";
import { PresentationOverlay } from "./presentation-overlay";
import { Presenter } from "./presenter";
import { addPresentationTimeline, PRESENTATION_MARK } from "./presentation-timeline";
import { addStationTimeline, STATION_MARK } from "./station-timeline";
import { useMediaQuery } from "./use-media-query";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const Scene = dynamic(() => import("./scene"), { ssr: false });

/** Outer parts leave first so nothing passes through its neighbour. */
const REMOVAL_ORDER: readonly ComponentId[] = [
  "gpu",
  "cooler",
  "ram",
  "cpu",
  "ssd",
  "motherboard",
  "psu",
  "case",
];

/** Timeline marks of the first half. The workstation continues from `end`, see station-timeline.ts. */
const MARK = {
  approach: 4,
  glass: 16,
  spread: 28,
  labels: 66,
  end: 100,
} as const;

/** Every timeline unit gets this much scrolling, so both halves share one pace. */
const SCROLL_PER_UNIT_SVH = 5.2;
const TOTAL = PRESENTATION_MARK.end;
/** Section height minus the pinned viewport is the scroll distance. */
const SECTION_HEIGHT = `${TOTAL * SCROLL_PER_UNIT_SVH + 100}vh`;
/** The menu link lands where every component is laid out. */
const EXPLODED_OFFSET = `${92 * SCROLL_PER_UNIT_SVH}vh`;
/** An open panel closes when the scroll leaves this range. */
const PANEL_RANGE = { from: MARK.labels + 12, to: STATION_MARK.reassembly + 1 } as const;

const PRODUCT_STAGE_START = PRESENTATION_MARK.clear + 10;

const STAGES = [
  { label: "Yig‘ilgan holat", from: 0 },
  { label: "Shisha panel", from: MARK.glass },
  { label: "Ajralish", from: MARK.spread },
  { label: "Komponentlar", from: MARK.labels },
  { label: "Qayta yig‘ilish", from: STATION_MARK.reassembly },
  { label: "Ish stoli", from: STATION_MARK.desk },
  { label: "Ish joyi", from: STATION_MARK.closing },
  { label: "Mahsulotlar", from: PRODUCT_STAGE_START },
  { label: "Jamoa", from: PRESENTATION_MARK.team },
] as const;

const PRODUCT_STAGE = STAGES.findIndex(({ from }) => from === PRODUCT_STAGE_START);
/** First stage that needs the workstation models. */
const STATION_STAGE = STAGES.findIndex(({ from }) => from === STATION_MARK.reassembly);

function createCalloutRefs(): CalloutRefs {
  return Object.fromEntries(
    COMPONENT_LIST.map(({ id }) => [id, { label: null, line: null, dot: null }]),
  ) as unknown as CalloutRefs;
}

export function Showcase() {
  const { selectedId, hoveredId, select, hover } = useShop();
  const section = useRef<HTMLElement>(null);
  const callouts = useRef<CalloutRefs>(createCalloutRefs());
  const stationCallouts = useRef<StationCalloutRefs>(createStationCalloutRefs());
  const [stage, setStage] = useState(0);
  const [inView, setInView] = useState(true);
  const lite = useMediaQuery("(pointer: coarse), (max-width: 767px)");
  const calmMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useGSAP(
    () => {
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: calmMotion ? true : 0.9,
          onUpdate: ({ progress, direction }) => {
            const position = progress * TOTAL;
            setStage(STAGES.findLastIndex(({ from }) => position >= from));
            // Only when leaving: the search opens a panel first and then scrolls towards the range.
            const leaving = direction < 0 ? position < PANEL_RANGE.from : position > PANEL_RANGE.to;
            if (leaving) select(null);
          },
        },
      });

      timeline
        .to("[data-hero-word]", { yPercent: -60, autoAlpha: 0, stagger: 1, duration: 9 }, 2)
        .to("[data-hero-note]", { autoAlpha: 0, duration: 5 }, 1)
        .to(rig, { approach: 1, duration: 20, ease: "power2.inOut" }, MARK.approach)
        .to(rig, { glass: 1, duration: 14, ease: "power2.inOut" }, MARK.glass)
        .to(rig, { recede: 1, duration: 10, ease: "power2.inOut" }, MARK.spread - 2)
        .to(rig, { spread: 1, duration: 34, ease: "power2.inOut" }, MARK.spread);

      REMOVAL_ORDER.forEach((id, index) => {
        timeline.to(
          rig.parts,
          { [id]: 1, duration: 20, ease: "power3.inOut" },
          MARK.spread + 2 + index * 2,
        );
      });

      timeline
        .to(rig, { labels: 1, duration: 12 }, MARK.labels)
        .set(rig, { rebuilt: true }, MARK.end);

      addStationTimeline(timeline, REMOVAL_ORDER);
      addPresentationTimeline(timeline);
    },
    { scope: section, dependencies: [calmMotion], revertOnUpdate: true },
  );

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={section}
      id="bosh-sahifa"
      aria-label="Kompyuter ichki tuzilishi"
      className="relative"
      style={{ height: SECTION_HEIGHT }}
    >
      <div
        id={EXPLODED_ANCHOR_ID}
        aria-hidden
        className="absolute"
        style={{ top: EXPLODED_OFFSET }}
      />

      <div className="stage-backdrop sticky top-0 h-svh overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-[calc(72px+3.5svh)] px-4 text-center">
          <h1 className="hero-title font-wide flex flex-col items-center font-extrabold landscape:flex-row landscape:justify-center landscape:gap-[0.32em]">
            <span data-hero-word>QUVVAT.</span>
            <span data-hero-word>TEZLIK.</span>
            <span data-hero-word className="text-pink">
              MUKAMMALLIK.
            </span>
          </h1>
        </div>

        <Presenter />

        <PartErrorBoundary fallback={<SceneFallback hidden={stage >= PRODUCT_STAGE} />}>
          <Scene
            callouts={callouts}
            stationCallouts={stationCallouts}
            stationReached={stage >= STATION_STAGE}
            lite={lite}
            calmMotion={calmMotion}
            inView={inView}
          />
        </PartErrorBoundary>

        <StationCallouts
          onElement={(id, element) => Object.assign(stationCallouts.current[id], element)}
        />

        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
          {COMPONENT_LIST.map(({ id }) => (
            <g key={id} className={hoveredId === id ? "text-pink" : "text-white/45"}>
              <path
                ref={(node) => {
                  callouts.current[id].line = node;
                }}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1}
                fill="none"
                stroke="currentColor"
                className="transition-colors duration-300"
              />
              <circle
                ref={(node) => {
                  callouts.current[id].dot = node;
                }}
                r={3}
                opacity={0}
                fill="#FF168C"
              />
            </g>
          ))}
        </svg>

        {COMPONENT_LIST.map(({ id, name, tagline }) => (
          <button
            key={id}
            type="button"
            ref={(node) => {
              callouts.current[id].label = node;
            }}
            onClick={() => select(id)}
            onPointerEnter={() => hover(id)}
            onPointerLeave={() => hover(null)}
            className="group invisible absolute left-0 top-0 w-[42vw] pt-1.5 text-left md:w-60"
          >
            <span className="font-wide block text-[13px] font-semibold leading-tight transition-colors group-hover:text-pink-soft lg:text-[15px] [@media(max-height:500px)]:text-[11px]">
              {name}
            </span>
            <span className="mt-1 hidden text-[13px] leading-snug text-muted md:[@media(min-height:560px)]:block">
              {tagline}
            </span>
          </button>
        ))}

        <div
          data-hero-note
          className="pointer-events-none absolute inset-x-0 bottom-16 flex flex-col items-center gap-3 md:inset-x-auto md:bottom-24 md:right-10 md:items-end"
        >
          <span aria-hidden className="h-10 w-px overflow-hidden bg-white/15">
            <span className="scroll-hint block size-full bg-pink" />
          </span>
          <p className="max-w-[26ch] text-balance text-center text-sm leading-snug text-white/70 md:text-right">
            Kompyuter ichki tuzilishini ko‘rish uchun pastga suring
          </p>
        </div>

        <PresentationOverlay />
        <StageProgress stage={stage} hidden={selectedId !== null} />
        {selectedId && <InfoPanel id={selectedId} />}
      </div>
    </section>
  );
}

function StageProgress({ stage, hidden }: { stage: number; hidden: boolean }) {
  return (
    <div
      className={`pointer-events-none absolute inset-x-5 bottom-5 transition-opacity duration-300 md:inset-x-10 ${hidden ? "opacity-0" : ""}`}
    >
      {/* Nine names do not fit a narrow rail, so only the current one is written out there. */}
      <p aria-hidden className="mb-2 text-[12px] leading-tight text-white lg:hidden">
        {STAGES[stage].label}
      </p>
      <ol aria-label="Animatsiya bosqichi" className="flex gap-1.5 lg:gap-2">
        {STAGES.map(({ label }, index) => (
          <li
            key={label}
            aria-current={index === stage ? "step" : undefined}
            className={`flex-1 border-t pt-2 text-[13px] leading-tight transition-colors duration-500 ${index <= stage ? "border-pink" : "border-white/15"} ${index === stage ? "text-white" : "text-white/55"}`}
          >
            <span className="sr-only lg:not-sr-only">{label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Shown when WebGL is unavailable: every component stays reachable. */
function SceneFallback({ hidden }: { hidden: boolean }) {
  const { select } = useShop();
  return (
    <div
      className={`absolute inset-0 grid place-content-center gap-6 px-6 pt-40 ${hidden ? "invisible" : ""}`}
    >
      <p className="text-center text-muted">
        Brauzeringiz 3D sahnani ocha olmadi. Komponentlarni ro‘yxatdan tanlang.
      </p>
      <ul className="grid grid-cols-2 gap-x-10">
        {COMPONENT_LIST.map(({ id, name }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => select(id)}
              className="w-full border-b border-white/15 py-3 text-left hover:text-pink-soft"
            >
              {name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
