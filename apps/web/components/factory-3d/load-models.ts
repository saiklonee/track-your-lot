import {
  BufferAttribute,
  DoubleSide,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type BufferGeometry,
  type Color,
  type Object3D,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wrapCloth } from './materials';

const modelNames = [
  'cart',
  'carton',
  'cloth_roll',
  'conveyor',
  'cutter',
  'folded',
  'light_table',
  'sewing_station',
  'shirt',
  'supervisor',
  'truck',
  'washer',
  'worker',
] as const;
export type ModelName = (typeof modelNames)[number];

/** All the shapes of a model that have the same colour, joined into one. */
export interface ModelPart {
  shape: BufferGeometry;
  material: MeshStandardMaterial;
  /** Two colours are placeholders: the fabric of a lot and a worker's shirt. */
  stands: 'fabric' | 'shirt' | undefined;
  /** Where the part that can move is, such as a drum. Undefined for the rest. */
  moves: Matrix4 | undefined;
}
export type Models = Record<ModelName, ModelPart[]>;

const finish = (roughness: number, metalness: number) =>
  new MeshStandardMaterial({
    vertexColors: true,
    side: DoubleSide,
    roughness,
    metalness,
  });
const matte = finish(0.65, 0);
const metal = finish(0.25, 1);
// The glass in the file bends light, and for that the whole scene is drawn twice.
const glass = new MeshStandardMaterial({
  color: '#dff3f5',
  transparent: true,
  opacity: 0.22,
  roughness: 0.05,
});

/**
 * The models have dozens of materials, and changing material is slow work for
 * the graphics card. Almost all of them differ only in colour. So the colour goes
 * into the shape itself, and two materials are enough. Only glass and lamps are special.
 */
function simplify(
  material: MeshStandardMaterial,
): Pick<ModelPart, 'material' | 'stands'> {
  const color = material.color.getHexString();
  if (color === 'ff00ff') return { material, stands: 'fabric' };
  if (color === '00ff00') return { material, stands: 'shirt' };
  if (material.transparent) return { material: glass, stands: undefined };
  const isLamp = material.emissive.getHexString() !== '000000';
  if (isLamp) return { material, stands: undefined };
  return {
    material: material.metalness > 0.5 ? metal : matte,
    stands: undefined,
  };
}

/** The models were made with a green for machines and hats. The app is blue. */
function withOurBlue(color: Color): Color {
  const { h, s, l } = color.getHSL({ h: 0, s: 0, l: 0 });
  const isGreen = h > 0.4 && h < 0.52 && s > 0.3;
  return isGreen ? color.clone().setHSL(0.6, 0.85, l) : color;
}

function paintShape(shape: BufferGeometry, { r, g, b }: Color) {
  const count = shape.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
  shape.setAttribute('color', new BufferAttribute(colors, 3));
}

const isMovingPart = (object: Object3D) => /^(drum|needle)/.test(object.name);

async function loadModel(name: ModelName): Promise<ModelPart[]> {
  const { scene } = await new GLTFLoader().loadAsync(`/models/${name}.glb`);
  scene.updateMatrixWorld(true);

  const parts = new Map<
    string,
    Omit<ModelPart, 'shape'> & { shapes: BufferGeometry[] }
  >();
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    let mover: Object3D | null = object;
    while (mover && !isMovingPart(mover)) mover = mover.parent;

    const { material, stands } = simplify(
      object.material as MeshStandardMaterial,
    );
    const key = `${mover?.name} ${material.uuid} ${stands}`;
    const part = parts.get(key) ?? {
      shapes: [],
      material,
      stands,
      moves: mover?.matrixWorld,
    };
    parts.set(key, part);

    const shape = (object.geometry as BufferGeometry).clone();
    for (const extra of Object.keys(shape.attributes)) {
      if (extra !== 'position' && extra !== 'normal') {
        shape.deleteAttribute(extra);
      }
    }
    if (material.vertexColors) {
      paintShape(
        shape,
        withOurBlue((object.material as MeshStandardMaterial).color),
      );
    }
    // A moving part keeps its own centre, so that it can turn around it.
    const place = mover
      ? new Matrix4().copy(mover.matrixWorld).invert()
      : new Matrix4();
    shape.applyMatrix4(place.multiply(object.matrixWorld));
    part.shapes.push(shape);
  });

  return [...parts.values()].map(({ shapes, ...part }) => ({
    ...part,
    shape: wrapCloth(mergeGeometries(shapes)),
  }));
}

export async function loadModels(): Promise<Models> {
  const loaded = await Promise.all(
    modelNames.map(async (name) => [name, await loadModel(name)] as const),
  );
  return Object.fromEntries(loaded) as Models;
}
