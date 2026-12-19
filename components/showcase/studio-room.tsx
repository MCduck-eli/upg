"use client";

import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  type Group,
  type MeshStandardMaterial,
  type Texture,
} from "three";
import { LogoSign } from "./logo-sign";
import { rig } from "./rig";
import { STUDIO_FLOOR_Y, WALL } from "./station-layout";

const WALL_SIZE = [170, 56] as const;
const FLOOR_SIZE = 150;
/** One concrete tile covers about three metres. */
const CONCRETE_TILE = 30;

const PORTRAIT_SIGN_SCALE = 0.62;

/** Concrete wall, floor and the backlit logo lettering. Fades in once the PC is back together. */
export function StudioRoom() {
  const aspect = useThree((state) => state.size.width / state.size.height);
  const [concrete, concreteNormal] = useTexture([
    "/textures/concrete.webp",
    "/textures/concrete-normal.webp",
  ]);
  const textures = useMemo(() => {
    return {
      wall: tile(concrete, WALL_SIZE[0], WALL_SIZE[1], SRGBColorSpace),
      wallNormal: tile(concreteNormal, WALL_SIZE[0], WALL_SIZE[1]),
      floorNormal: tile(concreteNormal, FLOOR_SIZE, FLOOR_SIZE),
      floorFade: createFloorFade(),
    };
  }, [concrete, concreteNormal]);

  const room = useRef<Group>(null);
  const wall = useRef<MeshStandardMaterial>(null);
  const floor = useRef<MeshStandardMaterial>(null);
  const sign = useRef<Group>(null);

  useFrame(() => {
    const { room: visibility } = rig.station;
    if (room.current) room.current.visible = visibility > 0;
    if (sign.current) sign.current.visible = visibility > 0.02;
    if (wall.current) wall.current.opacity = visibility;
    if (floor.current) floor.current.opacity = visibility;
  });

  const signOffset = WALL.signOffset[aspect < 1 ? "portrait" : "landscape"];
  const signScale = aspect < 1 ? PORTRAIT_SIGN_SCALE : 1;

  return (
    <group ref={room} visible={false}>
      <mesh position={[0, STUDIO_FLOOR_Y, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[FLOOR_SIZE, FLOOR_SIZE]} />
        <meshPhysicalMaterial
          specularIntensity={0.45}
          ref={floor}
          color="#0e0d0f"
          roughness={0.36}
          metalness={0.25}
          normalMap={textures.floorNormal}
          normalScale={[0.35, 0.35]}
          alphaMap={textures.floorFade}
          transparent
        />
      </mesh>

      <group
        position={[-Math.sin(WALL.yaw) * WALL.distance, 0, -Math.cos(WALL.yaw) * WALL.distance]}
        rotation-y={WALL.yaw}
      >
        <mesh position-y={STUDIO_FLOOR_Y + WALL_SIZE[1] / 2} receiveShadow>
          <planeGeometry args={[...WALL_SIZE]} />
          <meshStandardMaterial
            ref={wall}
            color="#5a555d"
            map={textures.wall}
            normalMap={textures.wallNormal}
            roughness={0.82}
            transparent
          />
        </mesh>

        <group
          ref={sign}
          position={[signOffset, WALL.signHeight, 0]}
          scale={[signScale, signScale, 1]}
        >
          <LogoSign />
        </group>
      </group>
    </group>
  );
}

function tile(source: Texture, width: number, height: number, colorSpace?: typeof SRGBColorSpace) {
  const texture = source.clone();
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(width / CONCRETE_TILE, height / CONCRETE_TILE);
  texture.anisotropy = 8;
  if (colorSpace) texture.colorSpace = colorSpace;
  return texture;
}

function createFloorFade() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(128, 128, 30, 128, 128, 126);
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(1, "#000");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
  }
  return new CanvasTexture(canvas);
}
