"use client";

import { Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import { CanvasTexture, MathUtils, type Group, type PointLight, type SpotLight } from "three";
import { PartErrorBoundary } from "./part-error-boundary";
import type { Vec3 } from "./layout";
import { rig } from "./rig";

const SHADOW_INTERVAL = 3;
const FLOOR_Y = -2.245;
const STUDIO_ROTATION = -0.74;
const STUDIO_HDR = "/hdri/studio.hdr";

interface SpotSetup {
  position: Vec3;
  angle: number;
  intensity: number;
}

/** Every studio spot has a close setup for the PC and a wide one for the workstation. */
const SPOTS = {
  key: {
    pc: { position: [3.5, 8.5, 6], angle: 0.62, intensity: 210 },
    station: { position: [8, 20, 9], angle: 0.6, intensity: 2600 },
  },
  fill: {
    pc: { position: [-5, 3, 10], angle: 0.5, intensity: 115 },
    station: { position: [-9, 9, 24], angle: 0.55, intensity: 2300 },
  },
  rimLeft: {
    pc: { position: [-7, 4, -5], angle: 0.6, intensity: 150 },
    station: { position: [-11, 13, -5], angle: 0.75, intensity: 1300 },
  },
  rimRight: {
    pc: { position: [7, 3, -5], angle: 0.6, intensity: 110 },
    station: { position: [19, 9, -21], angle: 0.6, intensity: 1500 },
  },
} satisfies Record<string, { pc: SpotSetup; station: SpotSetup }>;
/** Single products are small and dark, so the same setup is a little brighter for them. */
const SHOW_LIGHT_BOOST = 0.8;
const STATION_AIM: Vec3 = [3.5, -3, -7];

/** Moves a spot between its two setups together with the camera. */
function applySpotSetup(light: SpotLight | null, name: keyof typeof SPOTS) {
  if (!light) return;
  const { pc, station } = SPOTS[name];
  // The products stand where the PC was, so they get its close setup again.
  // The desk is gone by then: close lights would burn it out on its way.
  const show = MathUtils.smoothstep(rig.show.stage, 0.75, 1);
  const t = rig.station.stage * (1 - show);
  const mix = (a: number, b: number) => MathUtils.lerp(a, b, t);
  light.position.set(
    mix(pc.position[0], station.position[0]),
    mix(pc.position[1], station.position[1]),
    mix(pc.position[2], station.position[2]),
  );
  light.angle = mix(pc.angle, station.angle);
  light.intensity = mix(pc.intensity, station.intensity) * (1 + show * SHOW_LIGHT_BOOST);
  // The target is not part of the scene graph, so its matrix is refreshed by hand.
  light.target.position.set(STATION_AIM[0] * t, STATION_AIM[1] * t, STATION_AIM[2] * t);
  light.target.updateMatrixWorld();
}

function StageSpot({ name, color }: { name: keyof typeof SPOTS; color: string }) {
  const light = useRef<SpotLight>(null);
  useFrame(() => applySpotSetup(light.current, name));
  return <spotLight ref={light} penumbra={1} color={color} />;
}

/** Studio setup: a soft key from above, a neutral front fill and two restrained magenta rims. */
export function Lighting({ shadows }: { shadows: boolean }) {
  return (
    <>
      <KeyLight shadows={shadows} />
      <StageSpot name="fill" color="#f4f2ff" />
      <StageSpot name="rimLeft" color="#FF168C" />
      <StageSpot name="rimRight" color="#FF3BAC" />
      <InteriorLight />
      <CursorLight />
      <PartErrorBoundary fallback={<StudioEnvironment />}>
        <Suspense fallback={null}>
          <StudioEnvironment files={STUDIO_HDR} />
        </Suspense>
      </PartErrorBoundary>
    </>
  );
}

/** Shadows are redrawn every third frame: the lag is invisible and a full geometry pass is saved. */
function KeyLight({ shadows }: { shadows: boolean }) {
  const light = useRef<SpotLight>(null);
  const frame = useRef(0);
  useFrame(() => {
    if (!light.current) return;
    applySpotSetup(light.current, "key");
    light.current.shadow.autoUpdate = false;
    light.current.shadow.needsUpdate = frame.current % SHADOW_INTERVAL === 0;
    frame.current += 1;
  });
  return (
    <spotLight
      ref={light}
      penumbra={1}
      color="#fff6f2"
      castShadow={shadows}
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0003}
      shadow-normalBias={0.015}
      shadow-radius={5}
      shadow-camera-near={2}
      shadow-camera-far={70}
    />
  );
}

/** Photographed studio for believable reflections, plus softboxes in the brand colour. */
function StudioEnvironment({ files }: { files?: string }) {
  return (
    <Environment
      files={files}
      resolution={512}
      frames={1}
      environmentIntensity={0.34}
      environmentRotation={[0, STUDIO_ROTATION, 0]}
    >
      <Lightformer
        form="rect"
        intensity={5}
        position={[0, 7, 1]}
        rotation-x={Math.PI / 2}
        scale={[10, 1.4, 1]}
      />
      <Lightformer
        form="rect"
        intensity={4}
        position={[6, 2, 6]}
        target={[0, 0, 0]}
        scale={[0.8, 8, 1]}
      />
      <Lightformer
        form="rect"
        color="#FF168C"
        intensity={5}
        position={[-7, 1, 3]}
        target={[0, 0, 0]}
        scale={[0.9, 8, 1]}
      />
      <Lightformer
        form="rect"
        color="#FF3BAC"
        intensity={3}
        position={[6, -1, -5]}
        target={[0, 0, 0]}
        scale={[1.2, 7, 1]}
      />
    </Environment>
  );
}

/** LED strip inside the chassis. It fades as the parts leave the case. */
function InteriorLight() {
  const pink = useRef<PointLight>(null);
  const neutral = useRef<PointLight>(null);
  useFrame(() => {
    const mounted = (1 - rig.spread) * MathUtils.clamp(2 - rig.show.items.pc, 0, 1);
    if (pink.current) pink.current.intensity = 3.2 * mounted;
    if (neutral.current) neutral.current.intensity = 3.5 * mounted;
  });
  return (
    <>
      <pointLight ref={pink} position={[1.1, -0.7, 0.55]} color="#FF3BAC" distance={5} />
      <pointLight ref={neutral} position={[-0.2, 1.2, 1.3]} color="#fff4f8" distance={5} />
    </>
  );
}

function CursorLight() {
  const light = useRef<PointLight>(null);
  const viewport = useThree((state) => state.viewport);
  useFrame(({ pointer }, delta) => {
    if (!light.current) return;
    const { position } = light.current;
    position.x = MathUtils.damp(position.x, (pointer.x * viewport.width) / 2, 4, delta);
    position.y = MathUtils.damp(position.y, (pointer.y * viewport.height) / 2, 4, delta);
  });
  return (
    <pointLight ref={light} position={[0, 0, 3.4]} color="#FF8CCB" intensity={3} distance={7} />
  );
}

/** Reflective floor for the hero shot. It sinks away once the parts separate. */
export function Floor() {
  const group = useRef<Group>(null);
  const fade = useMemo(() => createRadialFade(), []);
  useFrame(() => {
    if (!group.current) return;
    group.current.position.y = FLOOR_Y - rig.spread * 5;
    // The desk takes over as the surface once the PC is back together.
    group.current.visible = rig.spread < 0.5 && rig.labels === 0 && !rig.rebuilt;
  });
  return (
    <group ref={group}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <MeshReflectorMaterial
          resolution={512}
          blur={[320, 90]}
          mixBlur={1}
          mixStrength={14}
          mirror={0}
          depthScale={0.8}
          minDepthThreshold={0.3}
          maxDepthThreshold={1.3}
          color="#0c0a0c"
          metalness={0.6}
          roughness={0.75}
          transparent
          alphaMap={fade}
        />
      </mesh>
    </group>
  );
}

function createRadialFade(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(128, 128, 20, 128, 128, 126);
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(1, "#000");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
  }
  return new CanvasTexture(canvas);
}
