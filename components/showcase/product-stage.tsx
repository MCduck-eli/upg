"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef, type ReactNode } from "react";
import { Box3, MathUtils, Vector3, type Group, type Object3D } from "three";
import type { ComponentId } from "@/lib/components-data";
import type { ProductId } from "@/lib/presentation-data";
import { PartErrorBoundary } from "./part-error-boundary";
import { SHOW_AZIMUTH, SHOW_MODELS, type ShowModel } from "./presentation-layout";
import { prepareModel } from "./prepare-model";
import { rig } from "./rig";
import { MonitorModel, StationModel } from "./workstation";

/** Products wait to the right of the frame and leave over its top edge. */
const ENTER_OFFSET = 11;
const ENTER_SPIN = 1.1;
const LEAVE_OFFSET = 10;
const LEAVE_SPIN = -0.7;
/** Slow turn that keeps going while the product is presented. */
const TURNTABLE = 0.16;
/** Gentle floating while a product is presented. */
const FLOAT = 0.08;
const FLOAT_TILT = 0.018;

function float(group: Group, time: number, strength: number) {
  group.position.y = Math.sin(time * 0.9) * FLOAT * strength;
  group.rotation.z = Math.sin(time * 0.6) * FLOAT_TILT * strength;
}

type ShownProductId = Exclude<ProductId, "pc">;
const SHOWN_PRODUCTS = Object.keys(SHOW_MODELS) as ShownProductId[];

/** 0 = waiting, 1 = presented, 2 = gone. */
function placeProduct(group: Group, progress: number) {
  const entering = 1 - Math.min(progress, 1);
  const leaving = Math.max(progress - 1, 0);
  group.visible = progress > 0 && progress < 2;
  group.position.set(entering * ENTER_OFFSET, leaving * LEAVE_OFFSET, 0);
  group.rotation.y = entering * ENTER_SPIN + leaving * LEAVE_SPIN;
}

/** The computer parts double as products, so every model is loaded only once. */
export function ProductStage({ shadows, calmMotion }: { shadows: boolean; calmMotion: boolean }) {
  return (
    <group rotation-y={SHOW_AZIMUTH}>
      {SHOWN_PRODUCTS.map((id) => (
        <Product key={id} id={id} calmMotion={calmMotion}>
          {SHOW_MODELS[id].map((model) => (
            <PartErrorBoundary key={model.source.name} fallback={null}>
              <Suspense fallback={null}>
                <ProductModel model={model} shadows={shadows} />
              </Suspense>
            </PartErrorBoundary>
          ))}
        </Product>
      ))}
    </group>
  );
}

function Product({
  id,
  calmMotion,
  children,
}: {
  id: ShownProductId;
  calmMotion: boolean;
  children: ReactNode;
}) {
  const path = useRef<Group>(null);
  const turntable = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!path.current || !turntable.current) return;
    placeProduct(path.current, rig.show.items[id]);
    if (calmMotion || !path.current.visible) return;
    turntable.current.rotation.y = Math.sin(clock.elapsedTime * 0.45) * TURNTABLE;
    float(turntable.current, clock.elapsedTime, 1);
  });
  return (
    <group ref={path} visible={false}>
      <group ref={turntable}>{children}</group>
    </group>
  );
}

function ProductModel({ model, shadows }: { model: ShowModel; shadows: boolean }) {
  const { kind, name } = model.source;
  if (kind === "part") return <PartProduct id={name as ComponentId} model={model} />;
  return (
    <Fitted url={`/models/workstation/${name}.glb`} model={model}>
      {name === "monitor" ? (
        <MonitorModel shadows={shadows} />
      ) : (
        <StationModel name={name} shadows={shadows} />
      )}
    </Fitted>
  );
}

function PartProduct({ id, model }: { id: ComponentId; model: ShowModel }) {
  const url = `/models/${id}.glb`;
  const { scene } = useGLTF(url);
  const { object } = useMemo(() => prepareModel(id, scene), [id, scene]);
  return (
    <Fitted url={url} model={model}>
      <primitive object={object} />
    </Fitted>
  );
}

/** Centres a model and scales its longest side to the wanted size. */
function Fitted({ url, model, children }: { url: string; model: ShowModel; children: ReactNode }) {
  const { scene } = useGLTF(url);
  const { scale, offset } = useMemo(() => measure(scene, model.size), [scene, model.size]);
  return (
    <group position={model.position ? [...model.position] : undefined}>
      <group rotation={[...model.rotation]} scale={scale}>
        <group position={offset}>{children}</group>
      </group>
    </group>
  );
}

function measure(object: Object3D, size: number) {
  const box = new Box3().setFromObject(object);
  const extent = box.getSize(new Vector3());
  return {
    scale: size / Math.max(extent.x, extent.y, extent.z),
    offset: box.getCenter(new Vector3()).negate(),
  };
}

/** Moves the assembled PC out of the frame once it has been presented. */
export function PcExit({ calmMotion, children }: { calmMotion: boolean; children: ReactNode }) {
  const group = useRef<Group>(null);
  const floating = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (floating.current && !calmMotion) {
      float(floating.current, clock.elapsedTime, rig.show.stage);
    }
    if (!group.current) return;
    const leaving = MathUtils.clamp(rig.show.items.pc - 1, 0, 1);
    group.current.visible = leaving < 1;
    group.current.position.y = leaving * LEAVE_OFFSET;
    group.current.rotation.y = leaving * LEAVE_SPIN;
  });
  return (
    <group ref={group}>
      <group ref={floating}>{children}</group>
    </group>
  );
}
