import { useLayoutEffect, useRef, type ReactNode } from 'react';
import {
  Matrix4,
  Mesh,
  type BufferGeometry,
  type Group,
  type Material,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** The pointer only has to find the carts, and those have their own box for it. */
export const ignorePointer = () => {};

/**
 * Joins all the things inside that never move into one shape per material.
 * The graphics card then gets a few large shapes instead of hundreds of small
 * ones, and that is most of what makes the 3D view quick.
 */
export function Merged({ children }: { children: ReactNode }) {
  const group = useRef<Group>(null);

  useLayoutEffect(() => {
    const root = group.current!;
    root.updateWorldMatrix(true, true);
    const toRoot = new Matrix4().copy(root.matrixWorld).invert();

    const byMaterial = new Map<string, Mesh[]>();
    const collect = (thing: Object3D) => {
      if (thing.userData.moves) return;
      if (thing instanceof Mesh) {
        const key = `${(thing.material as Material).uuid} ${thing.castShadow}`;
        byMaterial.set(key, [...(byMaterial.get(key) ?? []), thing]);
      }
      thing.children.forEach(collect);
    };
    collect(root);

    const joined: Mesh[] = [];
    const hidden: Mesh[] = [];
    for (const meshes of byMaterial.values()) {
      if (meshes.length < 2) continue;
      const shapes = meshes.map((mesh) => {
        const shape = mesh.geometry as BufferGeometry;
        const copy = shape.index ? shape.toNonIndexed() : shape.clone();
        return copy.applyMatrix4(
          new Matrix4().multiplyMatrices(toRoot, mesh.matrixWorld),
        );
      });
      const mesh = new Mesh(mergeGeometries(shapes), meshes[0]!.material);
      mesh.castShadow = meshes[0]!.castShadow;
      mesh.receiveShadow = true;
      mesh.raycast = ignorePointer;
      joined.push(mesh);
      hidden.push(...meshes);
    }
    for (const mesh of hidden) mesh.visible = false;
    root.add(...joined);

    return () => {
      for (const mesh of hidden) mesh.visible = true;
      root.remove(...joined);
      for (const mesh of joined) mesh.geometry.dispose();
    };
  }, []);

  return <group ref={group}>{children}</group>;
}
