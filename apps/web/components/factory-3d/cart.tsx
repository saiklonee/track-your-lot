import { useFrame } from '@react-three/fiber';
import { nextStage, type Lot, type Stage } from '@track-your-lot/shared';
import { useContext, useLayoutEffect, useRef, type Ref } from 'react';
import type { Group } from 'three';
import { cartSpot, routeToNextRoom, type Spot } from '../../lib/floor-plan';
import { buyerLooks } from '../../lib/looks';
import { logoCard } from './materials';
import { Merged } from './merged';
import { Model, StillContext } from './model';

const speed = 6.5;

/** One lot. It rolls to the next room when the lot has really moved. */
export function Cart({
  lot,
  place,
  onChoose,
  onHover,
  ref,
}: {
  lot: Lot;
  /** Which of the places in the room. */
  place: number;
  onChoose: () => void;
  onHover: (hovering: boolean) => void;
  ref: Ref<Group>;
}) {
  const cart = useRef<Group>(null);
  const route = useRef<Spot[]>([]);
  const lastStage = useRef<Stage>(undefined);
  const still = useContext(StillContext);
  const stage = lot.currentStage;
  const look = buyerLooks[lot.buyer];

  useLayoutEffect(() => {
    const position = cart.current!.position;
    const before = lastStage.current;
    const to = cartSpot(stage, place);
    lastStage.current = stage;

    const rolls = before && (before === stage || nextStage(before) === stage);
    if (still || !rolls) {
      // The first time, and after a reset, the cart is simply there.
      position.set(to.x, 0, to.z);
      cart.current!.rotation.y = 0;
      route.current = [];
    } else if (before === stage) {
      // Another cart came or went. Or this one is still on its way.
      route.current = [...route.current.slice(0, -1), to];
    } else {
      route.current = routeToNextRoom(position, before, to);
    }
  }, [stage, place, still]);

  useFrame((_state, delta) => {
    const { position, rotation } = cart.current!;
    let left = Math.min(delta, 0.05) * speed;
    while (left > 0 && route.current[0]) {
      const to = route.current[0];
      const dx = to.x - position.x;
      const dz = to.z - position.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 0.01) {
        // Turn the short way round, a bit in every frame.
        const turn = Math.atan2(-dz, dx) - rotation.y;
        const shortest = Math.atan2(Math.sin(turn), Math.cos(turn));
        rotation.y += shortest * Math.min(1, delta * 12);
      }
      if (distance <= left) {
        position.set(to.x, 0, to.z);
        left -= distance;
        route.current.shift();
      } else {
        position.x += (dx / distance) * left;
        position.z += (dz / distance) * left;
        left = 0;
      }
    }
  });

  return (
    <group ref={ref}>
      <group
        ref={cart}
        onClick={(event) => {
          event.stopPropagation();
          // Turning the view also ends with a click. Ignore that one.
          if (event.delta <= 6) onChoose();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          if (event.pointerType === 'mouse') onHover(true);
        }}
        onPointerOut={() => onHover(false)}
      >
        <Merged>
          <Model name="cart" />
          {[0, 1, 2, 3].map((layer) => (
            <Model
              key={layer}
              name="folded"
              fabric={lot.fabric}
              position={[0.08, 0.42 + layer * 0.285, 0]}
              rotation-y={(layer % 2) * Math.PI}
            />
          ))}
        </Merged>
        {look && (
          <mesh
            position={[0.08, 1.575, 0]}
            rotation-x={-Math.PI / 2}
            material={logoCard(look.icon, look.logo)}
          >
            <planeGeometry args={[0.72, 0.72]} />
          </mesh>
        )}
        {/* An invisible box, so that a cart is easy to hit. */}
        <mesh position-y={1}>
          <boxGeometry args={[2, 2.2, 1.8]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
    </group>
  );
}
