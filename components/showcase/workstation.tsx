"use client";

import { useGLTF, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import {
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SRGBColorSpace,
  Texture,
  type Group,
  type Object3D,
} from "three";
import { PartErrorBoundary } from "./part-error-boundary";
import { rig } from "./rig";
import {
  CHAIR,
  FACE_DESK,
  STATION_ITEMS,
  STUDIO_FLOOR_Y,
  type StationItemId,
  type StationPlacement,
} from "./station-layout";
import { StudioRoom } from "./studio-room";

const stationModel = (name: string) => `/models/workstation/${name}.glb`;

const SCREEN_IMAGE = "/textures/screen.webp";
const SCREEN_MATERIAL = "screen";
/** Above 1 the picture reaches the bloom threshold and reads as a lit display. */
const SCREEN_BRIGHTNESS = 1.15;

interface WorkstationProps {
  shadows: boolean;
}

type PlacedItemId = keyof typeof STATION_ITEMS;
const PLACED_ITEMS = Object.keys(STATION_ITEMS) as PlacedItemId[];

/** Everything around the PC. Each object is its own node with its own progress value in the rig. */
export function Workstation({ shadows }: WorkstationProps) {
  return (
    <>
      <PartErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <StudioRoom />
        </Suspense>
      </PartErrorBoundary>
      {PLACED_ITEMS.map((id) => (
        <PartErrorBoundary key={id} fallback={null}>
          <Suspense fallback={null}>
            <StationItem id={id} placement={STATION_ITEMS[id]} shadows={shadows} />
          </Suspense>
        </PartErrorBoundary>
      ))}
      <PartErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <Chair shadows={shadows} />
        </Suspense>
      </PartErrorBoundary>
    </>
  );
}

function StationItem({
  id,
  placement,
  shadows,
}: {
  id: StationItemId;
  placement: StationPlacement;
  shadows: boolean;
}) {
  const group = useRef<Group>(null);
  const { position, from, rotationY, spin } = placement;

  useFrame(() => {
    if (!group.current) return;
    const t = rig.station.items[id];
    const away = 1 - t;
    group.current.visible = t > 0;
    group.current.position.set(
      position[0] + from[0] * away,
      position[1] + from[1] * away,
      position[2] + from[2] * away,
    );
    group.current.rotation.y = rotationY + spin * away;
  });

  return (
    <group ref={group} visible={false}>
      {id === "monitor" ? (
        <MonitorModel shadows={shadows} />
      ) : (
        <StationModel name={placement.model} shadows={shadows} />
      )}
    </group>
  );
}

export function StationModel({ name, shadows }: { name: string; shadows: boolean }) {
  const { scene } = useGLTF(stationModel(name));
  const object = useMemo(() => cloneForStage(scene, shadows), [scene, shadows]);
  useUploadOnLoad(object);
  return <primitive object={object} />;
}

export function MonitorModel({ shadows }: { shadows: boolean }) {
  const { scene } = useGLTF(stationModel("monitor"));
  const picture = useTexture(SCREEN_IMAGE);
  const object = useMemo(() => {
    const clone = cloneForStage(scene, shadows);
    const screenTexture = picture.clone();
    screenTexture.colorSpace = SRGBColorSpace;
    screenTexture.flipY = false;
    screenTexture.anisotropy = 8;
    clone.traverse((node) => {
      if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) return;
      if (node.material.name !== SCREEN_MATERIAL) return;
      const display = new MeshBasicMaterial({ map: screenTexture });
      display.color.setScalar(SCREEN_BRIGHTNESS);
      node.material = display;
      node.castShadow = false;
    });
    return clone;
  }, [scene, picture, shadows]);
  useUploadOnLoad(object);
  return <primitive object={object} />;
}

/** Rolls in, pauses behind the desk for its label, then glides into place. */
function Chair({ shadows }: { shadows: boolean }) {
  const group = useRef<Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const { items, roll } = rig.station;
    const away = 1 - items.chair;
    group.current.visible = items.chair > 0;
    group.current.position.set(
      MathUtils.lerp(CHAIR.pulledOut[0], CHAIR.atDesk[0], roll) + CHAIR.from[0] * away,
      STUDIO_FLOOR_Y,
      MathUtils.lerp(CHAIR.pulledOut[1], CHAIR.atDesk[1], roll) + CHAIR.from[1] * away,
    );
    group.current.rotation.y = FACE_DESK + CHAIR.spin * away;
  });
  return (
    <group ref={group} visible={false}>
      <StationModel name="chair" shadows={shadows} />
    </group>
  );
}

function cloneForStage(scene: Group, shadows: boolean): Object3D {
  const clone = scene.clone(true);
  clone.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.castShadow = shadows;
    node.receiveShadow = shadows;
  });
  return clone;
}

/** Textures go to the GPU while the visitor is still on the first scene, not on first sight. */
function useUploadOnLoad(object: Object3D) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    object.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const materials: unknown[] = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) {
        if (!(material instanceof MeshStandardMaterial || material instanceof MeshBasicMaterial))
          continue;
        for (const value of Object.values(material)) {
          if (value instanceof Texture) gl.initTexture(value);
        }
      }
    });
  }, [gl, object]);
}
