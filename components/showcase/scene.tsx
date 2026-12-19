"use client";

import { PerformanceMonitor, useGLTF, useProgress } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  N8AO,
  Outline,
  SMAA,
  ToneMapping,
} from "@react-three/postprocessing";
import {
  CopyPass,
  ToneMappingMode,
  type EffectComposer as EffectComposerImpl,
  type Pass,
} from "postprocessing";
import { useCallback, useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { MathUtils, type Mesh, type MeshBasicMaterial } from "three";
import { useShop } from "@/components/shop-provider";
import { COMPONENT_IDS, type ComponentId } from "@/lib/components-data";
import { CalloutProjector, type CalloutRefs } from "./callouts";
import { CameraRig } from "./camera-rig";
import { Floor, Lighting } from "./lighting";
import { PcPart } from "./pc-part";
import { PcExit, ProductStage } from "./product-stage";
import { StationCalloutProjector, type StationCalloutRefs } from "./station-callouts";
import { Workstation } from "./workstation";

[...COMPONENT_IDS, "fan"].forEach((id) => useGLTF.preload(`/models/${id}.glb`));

interface SceneProps {
  callouts: RefObject<CalloutRefs>;
  stationCallouts: RefObject<StationCalloutRefs>;
  /** Touch devices and small screens get a lighter render path. */
  lite: boolean;
  calmMotion: boolean;
  inView: boolean;
  /** The visitor has scrolled to the part of the story that needs the workstation models. */
  stationReached: boolean;
}

/** Heaviest first. The scene steps down while the device cannot hold a smooth frame rate. */
const QUALITY_TIERS = [
  { occlusion: true, multisampling: 4, dpr: 1.5 },
  { occlusion: false, multisampling: 4, dpr: 1.5 },
  { occlusion: false, multisampling: 2, dpr: 1.25 },
] as const;
const SMOOTH_FPS = 52;

type N8AOPassImpl = Pass & { autoDetectTransparency?: boolean };

/**
 * The pass would otherwise redraw the whole scene twice per frame because of the
 * glass panel, for a difference that is barely visible.
 */
function disableTransparencyPasses(pass: N8AOPassImpl | null) {
  if (pass) pass.autoDetectTransparency = false;
}

/**
 * Disabling the pass is not enough: the composer would still resolve a depth texture for it and
 * run the full-screen copy that the React wrapper appends whenever an occlusion pass is present.
 */
function removeOcclusion(composer: EffectComposerImpl, pass: Pass) {
  composer.removePass(pass);
  const last = composer.passes.at(-1);
  if (last instanceof CopyPass) composer.removePass(last);
}

type MeshRegistry = Partial<Record<ComponentId, Record<string, Mesh[]>>>;

export default function Scene({
  callouts,
  stationCallouts,
  lite,
  calmMotion,
  inView,
  stationReached,
}: SceneProps) {
  const { selectedId, hoveredId, select, hover } = useShop();
  const [meshes, setMeshes] = useState<MeshRegistry>({});
  const registerMeshes = useCallback((id: ComponentId, source: string, list: Mesh[]) => {
    setMeshes((current) => ({ ...current, [id]: { ...current[id], [source]: list } }));
  }, []);

  // The workstation starts loading once the first scene is on screen.
  const [ready, setReady] = useState(false);
  const { active: loading } = useProgress();
  const [tier, setTier] = useState(0);
  const quality = QUALITY_TIERS[tier];
  // Changing the composer's props or children rebuilds every pass and blanks the canvas for
  // some frames, so a tier switch only updates the existing composer and its passes.
  const composer = useRef<EffectComposerImpl>(null);
  const occlusionPass = useRef<N8AOPassImpl>(null);
  useEffect(() => {
    if (!composer.current) return;
    composer.current.multisampling = quality.multisampling;
    if (!quality.occlusion && occlusionPass.current) {
      removeOcclusion(composer.current, occlusionPass.current);
    }
  }, [quality]);
  const stepDown = () => setTier((current) => Math.min(current + 1, QUALITY_TIERS.length - 1));

  const outlinedId = selectedId ?? hoveredId;
  const outlined = outlinedId ? Object.values(meshes[outlinedId] ?? {}).flat() : [];

  return (
    <>
      <Canvas
        className="!absolute inset-0"
        style={{ cursor: hoveredId && !selectedId ? "pointer" : undefined, touchAction: "pan-y" }}
        camera={{ fov: 28, near: 0.5, far: 200, position: [8, 2, 11] }}
        dpr={[1, lite ? 1.5 : quality.dpr]}
        shadows={lite ? false : "percentage"}
        frameloop={inView ? "always" : "never"}
        gl={{ antialias: lite, alpha: true, powerPreference: "high-performance" }}
        aria-hidden
      >
        {!lite && !loading && (
          <PerformanceMonitor
            ms={200}
            iterations={5}
            bounds={() => [SMOOTH_FPS, Infinity]}
            onDecline={stepDown}
          />
        )}
        <CameraRig calmMotion={calmMotion} />
        <Lighting shadows={!lite} />
        {!lite && <Floor />}
        <PcExit calmMotion={calmMotion}>
          {COMPONENT_IDS.map((id) => (
            <PcPart
              key={id}
              id={id}
              selected={selectedId === id}
              hovered={hoveredId === id}
              inspecting={selectedId !== null}
              calmMotion={calmMotion}
              onHover={hover}
              onSelect={select}
              onMeshes={registerMeshes}
            />
          ))}
        </PcExit>
        {ready && <Workstation shadows={!lite} />}
        {ready && <ProductStage shadows={!lite} calmMotion={calmMotion} />}
        <DimPlane visible={selectedId !== null} onDismiss={() => select(null)} />
        <CalloutProjector refs={callouts} hidden={selectedId !== null} />
        <StationCalloutProjector refs={stationCallouts} />
        {!lite && (
          <EffectComposer
            ref={composer}
            multisampling={QUALITY_TIERS[0].multisampling}
            autoClear={false}
          >
            <N8AO
              ref={(pass: N8AOPassImpl | null) => {
                occlusionPass.current = pass;
                disableTransparencyPasses(pass);
              }}
              enabled={quality.occlusion}
              halfRes
              aoRadius={0.45}
              distanceFalloff={0.6}
              intensity={2.6}
              color="#050306"
            />
            <Outline
              selection={outlined}
              visibleEdgeColor={0xff168c}
              hiddenEdgeColor={0x40061f}
              edgeStrength={2.2}
              blur
              xRay={false}
            />
            <Bloom mipmapBlur intensity={0.28} luminanceThreshold={1} luminanceSmoothing={0.3} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            <SMAA />
          </EffectComposer>
        )}
      </Canvas>
      <LoadingVeil onReady={() => setReady(true)} />
      <StationLoading visible={stationReached && loading} />
    </>
  );
}

/** The workstation loads in the background. This only shows when the visitor scrolls faster than that. */
function StationLoading({ visible }: { visible: boolean }) {
  const { progress } = useProgress();
  return (
    <p
      role="status"
      data-station-loading
      className={`pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 whitespace-nowrap border border-pink/45 bg-ink/80 px-4 py-2 text-xs text-white transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
    >
      {visible && `Ish stoli yuklanmoqda ${Math.round(progress)}%`}
    </p>
  );
}

/** Darkens everything behind the inspected part. Clicking it returns to the full view. */
function DimPlane({ visible, onDismiss }: { visible: boolean; onDismiss: () => void }) {
  const material = useRef<MeshBasicMaterial>(null);
  useFrame((_, delta) => {
    if (!material.current) return;
    material.current.opacity = MathUtils.damp(
      material.current.opacity,
      visible ? 0.86 : 0,
      6,
      delta,
    );
  });
  return (
    <mesh position-z={1.9} renderOrder={5} onClick={visible ? onDismiss : undefined}>
      <planeGeometry args={[60, 60]} />
      <meshBasicMaterial
        ref={material}
        color="#080808"
        transparent
        opacity={0}
        depthWrite={false}
      />
    </mesh>
  );
}

function LoadingVeil({ onReady }: { onReady: () => void }) {
  const { progress, active } = useProgress();
  const [done, setDone] = useState(false);

  const finish = useEffectEvent(() => {
    setDone(true);
    onReady();
  });

  useEffect(() => {
    if (done || active || progress < 100) return;
    // One extra beat lets shaders compile before the reveal.
    const timer = window.setTimeout(finish, 350);
    return () => window.clearTimeout(timer);
  }, [done, active, progress]);

  return (
    <div
      role="status"
      aria-hidden={done}
      className={`pointer-events-none absolute inset-0 z-10 flex items-end justify-center bg-ink pb-[18vh] transition-opacity duration-1000 ${done ? "opacity-0" : "opacity-100"}`}
    >
      <div className="w-52">
        <div className="h-px w-full bg-white/15">
          <div
            className="h-px origin-left bg-pink transition-transform duration-300"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
        <p className="mt-3 text-center text-xs text-muted">
          {done ? "Tayyor" : `3D model yuklanmoqda ${Math.round(progress)}%`}
        </p>
      </div>
    </div>
  );
}
