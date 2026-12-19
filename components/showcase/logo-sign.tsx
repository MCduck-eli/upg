import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  ExtrudeGeometry,
  MathUtils,
  Path,
  Shape,
  SRGBColorSpace,
  Vector2,
  type MeshBasicMaterial,
  type MeshPhysicalMaterial,
  type MeshStandardMaterial,
  type PointLight,
} from "three";
import letterData from "./logo-letters.json";
import { rig } from "./rig";
import { WALL } from "./station-layout";

/**
 * The outlines in logo-letters.json are traced from /public/brand/logo.png and use its pixel
 * grid. The face image is the same artwork with the colours extended past the letter edges, so
 * none of the old white background can show up on the rims.
 */
const LOGO_WIDTH = 316;
const LOGO_HEIGHT = 57;
const FACE_IMAGE = "/brand/logo-face.webp";

type Tone = "ink" | "pink";
type Point = readonly number[];
interface Letter {
  tone: string;
  outline: readonly Point[];
  holes: ReadonlyArray<readonly Point[]>;
}
const LETTERS: readonly Letter[] = letterData;
const TONES: readonly Tone[] = ["ink", "pink"];

const UNIT = WALL.signWidth / LOGO_WIDTH;
const SIGN_HEIGHT = LOGO_HEIGHT * UNIT;
/** The letters stand off the wall so the light behind them can spread. */
const WALL_GAP = 0.5;
const DEPTH = 0.75;
const BEVEL = 0.055;

const SIDE_COLOR: Readonly<Record<Tone, string>> = { ink: "#3a373d", pink: "#b3005f" };

const HALO_SPREAD = { x: 1.5, y: 4 } as const;
const HALO_INTENSITY = 0.62;
const GLOW_INTENSITY = 170;
const FACE_OFF = 0.06;
/** The pink face needs less: any brighter and tone mapping washes its colour out. */
const FACE_ON: Readonly<Record<Tone, number>> = { ink: 0.6, pink: 0.42 };

/** The original logo as separate 3D letters on the wall, lit from behind in the brand pink. */
export function LogoSign() {
  const maxAnisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy());
  const artwork = useTexture(FACE_IMAGE);
  const face = useMemo(() => {
    const texture = artwork.clone();
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = maxAnisotropy;
    // Extruded faces use their own coordinates as UVs, with the origin in the logo centre.
    texture.repeat.set(1 / WALL.signWidth, 1 / SIGN_HEIGHT);
    texture.offset.set(0.5, 0.5);
    return texture;
  }, [artwork, maxAnisotropy]);
  const halo = useMemo(() => createHalo(), []);
  const geometries = useMemo(() => TONES.map((tone) => ({ tone, geometry: extrude(tone) })), []);
  useEffect(() => () => geometries.forEach(({ geometry }) => geometry.dispose()), [geometries]);

  const haloMaterial = useRef<MeshBasicMaterial>(null);
  const glow = useRef<PointLight>(null);
  const sides = useRef<Partial<Record<Tone, MeshStandardMaterial | null>>>({});
  const faces = useRef<Partial<Record<Tone, MeshPhysicalMaterial | null>>>({});

  useFrame(() => {
    const { sign: power, room } = rig.station;
    haloMaterial.current?.color.set("#FF168C").multiplyScalar(power * HALO_INTENSITY);
    if (glow.current) glow.current.intensity = power * GLOW_INTENSITY;
    for (const tone of TONES) {
      const material = faces.current[tone];
      if (material) {
        material.emissiveIntensity = MathUtils.lerp(FACE_OFF, FACE_ON[tone], power) * room;
        dim(material, "#ffffff", room);
      }
      const side = sides.current[tone];
      if (side) dim(side, SIDE_COLOR[tone], room);
    }
  });

  return (
    <>
      {/* Light of the LEDs behind the letters. Additive, so the concrete stays visible. */}
      <mesh position-z={0.04} renderOrder={1}>
        <planeGeometry args={[WALL.signWidth * HALO_SPREAD.x, SIGN_HEIGHT * HALO_SPREAD.y]} />
        <meshBasicMaterial
          ref={haloMaterial}
          alphaMap={halo}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {geometries.map(({ tone, geometry }) => (
        <mesh key={tone} geometry={geometry} position-z={WALL_GAP} castShadow>
          <meshPhysicalMaterial
            ref={(material) => {
              faces.current[tone] = material;
            }}
            attach="material-0"
            map={face}
            emissive="#ffffff"
            emissiveMap={face}
            emissiveIntensity={FACE_OFF}
            metalness={0.2}
            roughness={0.28}
            clearcoat={1}
            clearcoatRoughness={0.12}
          />
          <meshStandardMaterial
            ref={(material) => {
              sides.current[tone] = material;
            }}
            attach="material-1"
            color={SIDE_COLOR[tone]}
            metalness={tone === "ink" ? 0.95 : 0.35}
            roughness={0.26}
          />
        </mesh>
      ))}
      <pointLight
        ref={glow}
        position={[0, -SIGN_HEIGHT * 0.9, 7]}
        color="#FF168C"
        intensity={0}
        distance={40}
      />
    </>
  );
}

/** The solid letters darken together with the wall, because they cannot turn transparent. */
function dim(material: MeshStandardMaterial, color: string, level: number) {
  material.color.set(color).multiplyScalar(level);
  material.envMapIntensity = level;
}

/** Logo pixels (y down) to sign units (y up) around the logo centre. */
const toSign = ([x, y]: Point) =>
  new Vector2((x - LOGO_WIDTH / 2) * UNIT, (LOGO_HEIGHT / 2 - y) * UNIT);

function extrude(tone: Tone) {
  const shapes = LETTERS.filter((letter) => letter.tone === tone).map(({ outline, holes }) => {
    const shape = new Shape(outline.map(toSign));
    shape.holes = holes.map((hole) => new Path(hole.map(toSign)));
    return shape;
  });
  return new ExtrudeGeometry(shapes, {
    depth: DEPTH,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    // Keeps the widest part of the bevel on the original outline.
    bevelOffset: -BEVEL,
    bevelSegments: 3,
  });
}

/** Soft glow that follows the outline of every letter. */
function createHalo() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  const scale = canvas.width / (LOGO_WIDTH * HALO_SPREAD.x);
  canvas.height = Math.round(LOGO_HEIGHT * HALO_SPREAD.y * scale);
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#000";
    context.fillRect(0, 0, canvas.width, canvas.height);
    // The letters are drawn off-canvas so only their blurred shadow remains.
    const left = (canvas.width - LOGO_WIDTH * scale) / 2 - canvas.width * 2;
    const top = (canvas.height - LOGO_HEIGHT * scale) / 2;
    context.beginPath();
    for (const { outline, holes } of LETTERS) {
      for (const loop of [outline, ...holes]) {
        loop.forEach(([x, y], index) => {
          const point = [left + x * scale, top + y * scale] as const;
          if (index === 0) context.moveTo(...point);
          else context.lineTo(...point);
        });
        context.closePath();
      }
    }
    context.shadowOffsetX = canvas.width * 2;
    context.fillStyle = "#fff";
    for (const { blur, level } of [
      { blur: 90, level: 0.45 },
      { blur: 34, level: 0.5 },
      { blur: 10, level: 0.7 },
    ]) {
      context.shadowColor = `rgba(255,255,255,${level})`;
      context.shadowBlur = blur;
      context.fill("evenodd");
    }
  }
  return new CanvasTexture(canvas);
}
