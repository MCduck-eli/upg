import {
  AdditiveBlending,
  Box3,
  CanvasTexture,
  Color,
  DataTexture,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type Material,
  type Object3D,
} from "three";
import type { ComponentId } from "@/lib/components-data";

export const BRAND_PINK = new Color("#FF168C");

export type ModelId = ComponentId | "fan";

type MaterialRules = Partial<Record<ModelId, readonly string[]>>;

/** Material names repeat across models, so every rule is scoped to its model. */
const SCREEN_MATERIALS: MaterialRules = { cooler: ["Material.054"] };
const GRAIN_MATERIALS: MaterialRules = {
  case: ["Material.001", "material_0"],
  psu: ["Material"],
  cooler: ["Material.051"],
  fan: ["FanFrame"],
};
const LIGHT_STRIP_MATERIALS: MaterialRules = { gpu: ["rgbs", "rgb2"] };
/** The chassis stays near black; the small power supply needs help to read against the backdrop. */
const ENV_INTENSITY: Partial<Record<ModelId, number>> = { case: 0.7, psu: 1.8, cpu: 1.2 };
const FAN_BLADES = "FanBlades";
const RADIATOR_FINS = "RadiatorFins";
/** A flat mirror-like lid is either white or black; a satin finish reads as metal at any angle. */
const HEAT_SPREADER_MATERIALS: MaterialRules = {
  cpu: ["metal", "Material.003"],
};

const GLASS_TINT_OPACITY = 0.2;

export interface PreparedModel {
  object: Object3D;
  /** Fan rotors with the local axis they spin around. */
  rotors: Array<{ pivot: Group; axis: Vector3 }>;
  /** Side panel pieces that slide away together. */
  panel: Object3D[];
  /** Glass layers with the opacity they have while the panel is closed. */
  glassLayers: Array<{ material: Material; opacity: number }>;
  /** Materials that can take a soft pink tint while the part is active. */
  tintable: MeshStandardMaterial[];
  meshes: Mesh[];
}

/** Fine powder-coat grain. Perfectly flat black metal is what makes a render look like a toy. */
function createGrainNormalMap(): DataTexture {
  const size = 256;
  const heights = Float32Array.from({ length: size * size }, () => Math.random());
  const at = (x: number, y: number) =>
    heights[((y + size) % size) * size + ((x + size) % size)];
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const offset = (y * size + x) * 4;
      data[offset] = 128 + (at(x - 1, y) - at(x + 1, y)) * 70;
      data[offset + 1] = 128 + (at(x, y - 1) - at(x, y + 1)) * 70;
      data[offset + 2] = 255;
      data[offset + 3] = 255;
    }
  }
  const texture = new DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.setScalar(2.5);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/** Light from LEDs in the hub: strongest at the blade root, fading towards the tip (u = r / R). */
function createHubGlowMap(): DataTexture {
  const size = 128;
  const data = new Uint8Array(size * 4);
  for (let x = 0; x < size; x++) {
    const radius = x / (size - 1);
    const glow = radius < 0.33 ? 0 : Math.exp(-(radius - 0.33) * 3.6);
    data.fill(Math.round(glow * 255), x * 4, x * 4 + 3);
    data[x * 4 + 3] = 255;
  }
  const texture = new DataTexture(data, size, 1);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** Fin core between flat coolant channels inside a solid frame, seen from a distance. */
function createRadiatorMap(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (context) {
    const frame = 30;
    const channels = 14;
    const pitch = (canvas.height - frame * 2) / channels;
    context.fillStyle = "#1c1c1f";
    context.fillRect(0, 0, canvas.width, canvas.height);
    for (let row = 0; row < channels; row++) {
      const top = frame + row * pitch + 4;
      context.fillStyle = "#060607";
      context.fillRect(frame, top, canvas.width - frame * 2, pitch - 8);
      context.fillStyle = "#3a3a3f";
      for (let x = frame; x < canvas.width - frame; x += 5) context.fillRect(x, top, 2, pitch - 8);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

let radiatorMap: CanvasTexture | null = null;
let grainNormalMap: DataTexture | null = null;
let hubGlowMap: DataTexture | null = null;

function tuneMaterial(id: ModelId, source: MeshStandardMaterial): MeshStandardMaterial {
  const material = source.clone();
  material.envMapIntensity = ENV_INTENSITY[id] ?? 1;
  if (SCREEN_MATERIALS[id]?.includes(source.name) && material.map) {
    material.emissiveMap = material.map;
    material.emissive.copy(BRAND_PINK);
    material.emissiveIntensity = 0.9;
    material.color.setScalar(0.04);
    material.roughness = 0.12;
  }
  if (GRAIN_MATERIALS[id]?.includes(source.name)) {
    grainNormalMap ??= createGrainNormalMap();
    material.normalMap = grainNormalMap;
    material.normalScale = new Vector2(0.22, 0.22);
  }
  if (LIGHT_STRIP_MATERIALS[id]?.includes(source.name)) {
    material.emissive.copy(BRAND_PINK);
    material.emissiveIntensity = 0.8;
  }
  if (HEAT_SPREADER_MATERIALS[id]?.includes(source.name)) {
    material.color.setScalar(0.85);
    material.metalness = 0;
    material.roughness = 0.7;
  }
  if (source.name === RADIATOR_FINS) {
    radiatorMap ??= createRadiatorMap();
    material.map = radiatorMap;
  }
  if (source.name === FAN_BLADES) {
    hubGlowMap ??= createHubGlowMap();
    material.emissiveMap = hubGlowMap;
    material.emissive.copy(BRAND_PINK);
    material.emissiveIntensity = 1.1;
  }
  return material;
}

function createRotor(blades: Object3D): PreparedModel["rotors"][number] | null {
  const parent = blades.parent;
  if (!parent) return null;
  const bounds = new Box3().setFromObject(blades);
  const size = bounds.getSize(new Vector3());
  const pivot = new Group();
  pivot.position.copy(parent.worldToLocal(bounds.getCenter(new Vector3())));
  parent.add(pivot);
  pivot.updateMatrixWorld(true);
  pivot.attach(blades);

  // A fan is thinnest along its own axle.
  const thinnest = Math.min(size.x, size.y, size.z);
  const axis = new Vector3(
    Number(size.x === thinnest),
    Number(size.y === thinnest),
    Number(size.z === thinnest),
  );
  return { pivot, axis };
}

/**
 * Glass is drawn twice: a dark tint, then reflections added on top. A single
 * transparent material would fade the reflections together with the tint.
 */
function applyGlass(panes: Mesh[]): PreparedModel["glassLayers"] {
  const tint = new MeshStandardMaterial({
    color: "#000000",
    roughness: 1,
    envMapIntensity: 0,
    transparent: true,
    opacity: GLASS_TINT_OPACITY,
    depthWrite: false,
  });
  const reflection = new MeshPhysicalMaterial({
    color: "#000000",
    metalness: 0,
    roughness: 0.03,
    ior: 1.5,
    envMapIntensity: 1,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  // Keep only the studio reflections: point lights would show up as white hot spots.
  reflection.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_fragment_end>",
      "#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3(0.0);",
    );
  };
  for (const pane of panes) {
    pane.material = tint;
    pane.castShadow = false;
    pane.receiveShadow = false;
    const gloss = new Mesh(pane.geometry, reflection);
    gloss.renderOrder = 2;
    pane.add(gloss);
  }
  return [
    { material: tint, opacity: GLASS_TINT_OPACITY },
    { material: reflection, opacity: 1 },
  ];
}

function collectMeshes(root: Object3D): Mesh[] {
  const meshes: Mesh[] = [];
  root.traverse((child) => {
    if (child instanceof Mesh) meshes.push(child);
  });
  return meshes;
}

/** Clones a loaded GLB and applies the studio materials. The cached original stays untouched. */
export function prepareModel(id: ModelId, source: Object3D): PreparedModel {
  const object = source.clone(true);
  object.updateMatrixWorld(true);

  const tuned = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  const meshes = collectMeshes(object);
  for (const mesh of meshes) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (!(mesh.material instanceof MeshStandardMaterial)) continue;
    const original = mesh.material;
    const material = tuned.get(original) ?? tuneMaterial(id, original);
    tuned.set(original, material);
    mesh.material = material;
  }

  const blades: Object3D[] = [];
  const panel: Object3D[] = [];
  object.traverse((child) => {
    if (child.name.startsWith("blades")) blades.push(child);
    if (child.name.startsWith("panel")) panel.push(child);
  });
  const panes = panel
    .filter((child) => child.name === "panel_glass")
    .flatMap((child) => collectMeshes(child));

  return {
    object,
    rotors: blades.map(createRotor).filter((rotor) => rotor !== null),
    panel,
    glassLayers: panes.length > 0 ? applyGlass(panes) : [],
    tintable: [...tuned.values()].filter(
      (material) => !material.emissiveMap && material.emissive.getHex() === 0x000000,
    ),
    meshes,
  };
}
