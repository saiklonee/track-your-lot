import { useFrame, type ThreeElements } from '@react-three/fiber';
import {
  createContext,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { Quaternion, Vector3, type Group, type Material } from 'three';
import type { ModelName, ModelPart, Models } from './load-models';
import { boxShape, cloth, plain } from './materials';
import { ignorePointer } from './merged';

export const ModelsContext = createContext<Models | undefined>(undefined);
/** True for people who asked their computer for less motion. */
export const StillContext = createContext(false);

/** Changes a thing a little in every frame. "time" is in seconds. */
export type Animate = (thing: Group, time: number) => void;

function useAnimation(animate: Animate | undefined) {
  const group = useRef<Group>(null);
  const still = useContext(StillContext);
  useFrame(({ clock }) => {
    if (animate && !still && group.current) {
      animate(group.current, clock.elapsedTime);
    }
  });
  return group;
}

type GroupProps = Omit<ThreeElements['group'], 'ref'>;

export function Animated({
  animate,
  ...props
}: GroupProps & { animate?: Animate }) {
  return (
    <group
      ref={useAnimation(animate)}
      userData={{ moves: animate !== undefined }}
      {...props}
    />
  );
}

/** A copy of a 3D model. Its placeholder colours become a cloth and a shirt. */
export function Model({
  name,
  fabric = '',
  shirt = '#ffffff',
  animate,
  animatePart,
  inMovingPart,
  ...props
}: GroupProps & {
  name: ModelName;
  fabric?: string;
  shirt?: string;
  animate?: Animate;
  animatePart?: Animate;
  inMovingPart?: ReactNode;
}) {
  const parts = useContext(ModelsContext)![name];
  const moving = parts.filter((part) => part.moves);

  const draw = (part: ModelPart, index: number) => {
    let material: Material = part.material;
    if (part.stands === 'fabric') material = cloth(fabric);
    if (part.stands === 'shirt') material = plain(shirt);
    return (
      <mesh
        key={index}
        geometry={part.shape}
        material={material}
        castShadow={part.material.opacity === 1}
        raycast={ignorePointer}
        receiveShadow
      />
    );
  };

  return (
    <Animated animate={animate} {...props}>
      {parts.filter((part) => !part.moves).map(draw)}
      {moving[0]?.moves && (
        <MovingPart place={moving[0].moves} animate={animatePart}>
          {moving.map(draw)}
          {inMovingPart}
        </MovingPart>
      )}
    </Animated>
  );
}

function MovingPart({
  place,
  animate,
  children,
}: {
  place: NonNullable<ModelPart['moves']>;
  animate?: Animate;
  children: ReactNode;
}) {
  const { position, quaternion, scale } = useMemo(() => {
    const parts = {
      position: new Vector3(),
      quaternion: new Quaternion(),
      scale: new Vector3(),
    };
    place.decompose(parts.position, parts.quaternion, parts.scale);
    return parts;
  }, [place]);
  return (
    <group position={position} quaternion={quaternion} scale={scale}>
      <Animated animate={animate}>{children}</Animated>
    </group>
  );
}

/** A box with soft edges. It stands on its position, not around it. */
export function Box({
  size: [width, height, depth],
  at: [x, y, z],
  color = '',
  fabric,
  shadow = true,
}: {
  size: [number, number, number];
  at: [number, number, number];
  color?: string;
  fabric?: string;
  shadow?: boolean;
}) {
  return (
    <mesh
      geometry={boxShape(width, height, depth)}
      material={fabric ? cloth(fabric) : plain(color)}
      position={[x, y + height / 2, z]}
      castShadow={shadow}
      receiveShadow
    />
  );
}

/** A round post that stands on its position. */
export function Post({
  radius,
  height,
  at: [x, y, z],
  color,
}: {
  radius: number;
  height: number;
  at: [number, number, number];
  color: string;
}) {
  return (
    <mesh
      material={plain(color)}
      position={[x, y + height / 2, z]}
      castShadow
      receiveShadow
    >
      <cylinderGeometry args={[radius, radius, height, 24]} />
    </mesh>
  );
}
