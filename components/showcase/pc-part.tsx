"use client";

import { Edges, useGLTF } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Euler, MathUtils, Quaternion, Vector3, type Group, type Mesh } from "three";
import type { ComponentId } from "@/lib/components-data";
import { ASSEMBLED, FAN_MOUNTS, PART_SIZE, getExplodedLayout, type FanMount } from "./layout";
import { PartErrorBoundary } from "./part-error-boundary";
import { BRAND_PINK, prepareModel, type ModelId, type PreparedModel } from "./prepare-model";
import { isInteractive, RECEDE_DEPTH, rig } from "./rig";

const modelUrl = (id: ModelId) => `/models/${id}.glb`;

/** Parts leave through the open glass side before travelling to their slot. */
const EXIT_DEPTH = 2.6;
const FAN_SPEED = 7;
const RAM_STICK_OFFSET = 0.1;

// Reused every frame to avoid allocations in the render loop.
const fromSlot = new Vector3();
const toExploded = new Vector3();
const sway = new Quaternion();
const swayEuler = new Euler();

interface PcPartProps {
  id: ComponentId;
  selected: boolean;
  hovered: boolean;
  /** True while another part is being inspected. */
  inspecting: boolean;
  calmMotion: boolean;
  onHover: (id: ComponentId | null) => void;
  onSelect: (id: ComponentId) => void;
  /** Reports meshes for the outline pass; `source` separates the body from its fans. */
  onMeshes: (id: ComponentId, source: string, meshes: Mesh[]) => void;
}

export function PcPart(props: PcPartProps) {
  const { id, selected, hovered, inspecting, calmMotion, onHover, onSelect } = props;
  const outer = useRef<Group>(null);
  const focus = useRef(0);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const layout = getExplodedLayout(aspect);

  const path = useMemo(() => {
    const exploded = layout.parts[id];
    const start = new Vector3(...ASSEMBLED[id]);
    const end = new Vector3(...exploded.position);
    return {
      start,
      end,
      exit: new Vector3(start.x, start.y, start.z + (id === "case" ? 0 : EXIT_DEPTH)),
      focus: new Vector3(...layout.focus.position),
      focusScale: layout.focus.size / Math.max(...PART_SIZE[id]),
      identity: new Quaternion(),
      rotation: new Quaternion().setFromEuler(new Euler(...exploded.rotation)),
      scale: exploded.scale,
    };
  }, [id, layout]);

  useFrame((state, delta) => {
    const group = outer.current;
    if (!group) return;
    const t = rig.parts[id];
    const focusing = selected && rig.spread > 0.85 ? 1 : 0;
    focus.current = MathUtils.damp(focus.current, focusing, 5, delta);
    const f = focus.current;

    // Quadratic curve: slot in the case -> out of the side -> exploded position.
    fromSlot.lerpVectors(path.start, path.exit, t);
    fromSlot.z -= rig.recede * RECEDE_DEPTH * (1 - t);
    toExploded.lerpVectors(path.exit, path.end, t);
    group.position.lerpVectors(fromSlot, toExploded, t);
    if (!calmMotion) {
      group.position.y +=
        Math.sin(state.clock.elapsedTime * 0.8 + path.end.x + path.end.y) * 0.03 * t * (1 - f);
    }
    group.position.lerp(path.focus, f);

    group.quaternion.slerpQuaternions(path.identity, path.rotation, t);
    if (f > 0.001) {
      const idle = calmMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.5) * 0.28;
      swayEuler.set(-state.pointer.y * 0.35 * f, (idle + state.pointer.x * 0.7) * f, 0);
      group.quaternion.premultiply(sway.setFromEuler(swayEuler));
    }
    group.scale.setScalar(
      MathUtils.lerp(MathUtils.lerp(1, path.scale, t), path.focusScale, f),
    );
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    if (!isInteractive() || inspecting) return;
    event.stopPropagation();
    onHover(id);
  };
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (!isInteractive() || inspecting) return;
    event.stopPropagation();
    onSelect(id);
  };

  return (
    <group ref={outer}>
      <PartErrorBoundary fallback={<PartPlaceholder id={id} />}>
        <Suspense fallback={null}>
          <PartModel {...props} active={hovered || selected} />
        </Suspense>
      </PartErrorBoundary>
      {FAN_MOUNTS[id]?.map((mount, index) => (
        <PartErrorBoundary key={index} fallback={null}>
          <Suspense fallback={null}>
            <Fan
              part={id}
              name={`fan-${index}`}
              mount={mount}
              calmMotion={calmMotion}
              onMeshes={props.onMeshes}
            />
          </Suspense>
        </PartErrorBoundary>
      ))}
      {/* Simple hit box: raycasting the detailed mesh on every pointer move is too slow. */}
      <mesh onPointerOver={handleOver} onPointerOut={() => onHover(null)} onClick={handleClick}>
        <boxGeometry args={[...PART_SIZE[id]]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
    </group>
  );
}

function PartModel({
  id,
  active,
  calmMotion,
  onMeshes,
}: PcPartProps & { active: boolean }) {
  const { scene } = useGLTF(modelUrl(id));
  const sticks = useMemo<PreparedModel[]>(
    () =>
      id === "ram" ? [prepareModel(id, scene), prepareModel(id, scene)] : [prepareModel(id, scene)],
    [scene, id],
  );
  const stickRefs = useRef<Array<Group | null>>([]);
  const tint = useRef(0);

  useEffect(() => {
    onMeshes(id, "body", sticks.flatMap((stick) => stick.meshes));
    return () => onMeshes(id, "body", []);
  }, [id, sticks, onMeshes]);

  useFrame((_, delta) => {
    tint.current = MathUtils.damp(tint.current, active ? 1 : 0, 8, delta);
    const t = rig.parts[id];

    sticks.forEach((model, index) => {
      for (const material of model.tintable) {
        material.emissive.copy(BRAND_PINK).multiplyScalar(tint.current * 0.01);
      }
      if (!calmMotion) {
        for (const { pivot, axis } of model.rotors) {
          pivot.rotateOnAxis(axis, delta * FAN_SPEED);
        }
      }
      // The panel lifts off towards the camera, then drifts back and dissolves.
      const lift = MathUtils.smoothstep(rig.glass, 0, 0.45);
      const drift = MathUtils.smoothstep(rig.glass, 0.3, 1);
      for (const piece of model.panel) {
        piece.position.z = lift * 0.7 + drift * 1.1;
        piece.position.x = -drift * 2.2;
        piece.visible = rig.glass < 0.99;
      }
      for (const { material, opacity } of model.glassLayers) {
        material.opacity = opacity * (1 - MathUtils.smoothstep(rig.glass, 0.55, 1));
      }
      const stick = stickRefs.current[index];
      if (stick && sticks.length > 1) {
        const side = index === 0 ? -1 : 1;
        // Side by side in their slots, one above the other in the exploded view.
        stick.position.set(side * RAM_STICK_OFFSET * (1 - t), 0, side * 0.23 * t);
      }
    });
  });

  return sticks.map((model, index) => (
    <group
      key={index}
      ref={(group) => {
        stickRefs.current[index] = group;
      }}
    >
      <primitive object={model.object} />
    </group>
  ));
}

interface FanProps {
  part: ComponentId;
  name: string;
  mount: FanMount;
  calmMotion: boolean;
  onMeshes: PcPartProps["onMeshes"];
}

function Fan({ part, name, mount, calmMotion, onMeshes }: FanProps) {
  const { scene } = useGLTF(modelUrl("fan"));
  const model = useMemo(() => prepareModel("fan", scene), [scene]);

  useEffect(() => {
    onMeshes(part, name, model.meshes);
    return () => onMeshes(part, name, []);
  }, [part, name, model, onMeshes]);

  useFrame((_, delta) => {
    if (calmMotion) return;
    for (const { pivot, axis } of model.rotors) pivot.rotateOnAxis(axis, delta * FAN_SPEED);
  });

  return (
    <group position={mount.position} rotation={[...mount.rotation]} scale={mount.scale}>
      <primitive object={model.object} />
    </group>
  );
}

function PartPlaceholder({ id }: { id: ComponentId }) {
  return (
    <mesh>
      <boxGeometry args={[...PART_SIZE[id]]} />
      <meshStandardMaterial color="#141416" metalness={0.6} roughness={0.5} />
      <Edges color="#FF168C" />
    </mesh>
  );
}
