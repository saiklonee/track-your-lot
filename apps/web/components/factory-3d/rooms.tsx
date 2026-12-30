import type { Board, Stage } from '@track-your-lot/shared';
import type { ReactNode } from 'react';
import type { Room } from '../../lib/floor-plan';
import { cloth, colors, truckSign } from './materials';
import { Animated, Box, Model, Post } from './model';

const shirts = ['#e6c37a', '#8fc7bb', '#c98aa3', '#9fb5da'];

/** What stands in every room. All places are measured from the middle of the room. */
export function Rooms({
  rooms,
  factory,
}: {
  rooms: Room[];
  factory: Board['factory'];
}) {
  // shortcut: there are models for six kinds of rooms, so other steps borrow one.
  // Make new models when a step needs its own machines.
  const inside: Record<Stage['icon'], () => ReactNode> = {
    cutting: () => <CuttingRoom />,
    stitching: () => <StitchingRoom />,
    washing: () => <WashingRoom />,
    quality_check: () => <CheckingRoom />,
    packing: () => <PackingRoom />,
    dispatch: () => <DispatchRoom factory={factory} />,
    printing: () => <CuttingRoom />,
    embroidery: () => <StitchingRoom />,
    dyeing: () => <WashingRoom />,
    pressing: () => <CheckingRoom />,
    trimming: () => <CheckingRoom />,
    tagging: () => <PackingRoom />,
  };
  return rooms.map(({ stage, side, x, z }, step) => (
    <group key={stage.key} position={[x, 0, z]}>
      {inside[stage.icon]()}
      <Model
        name="supervisor"
        shirt="#ffd21f"
        scale={1.14}
        position={[5.2, 0, side * -3.1]}
        animate={(person, time) => {
          person.rotation.y = -0.25 + Math.sin(time * 0.7 + step) * 0.35;
        }}
      />
    </group>
  ));
}

function Worker({
  x,
  z,
  shirt,
  turn = Math.PI,
}: {
  x: number;
  z: number;
  shirt: string;
  turn?: number;
}) {
  return (
    <group position={[x, 0, z]} rotation-y={turn}>
      <Model
        name="worker"
        shirt={shirt}
        scale={1.02}
        animate={(person, time) => {
          person.rotation.y = Math.sin(time * 1.3 + x * 2) * 0.09;
        }}
      />
    </group>
  );
}

/** Cloth on long tables, with rolls against the wall. */
function CuttingRoom() {
  return (
    <>
      {[
        { z: -1.9, fabric: 'dots' },
        { z: 0.3, fabric: 'mustard' },
      ].map(({ z, fabric }) => (
        <group key={z} position={[0, 0, z]}>
          <Table />
          {[0, 1, 2].map((layer) => (
            <Box
              key={layer}
              size={[5.6, 0.04, 1.2]}
              at={[-0.6, 1 + layer * 0.04, 0]}
              fabric={fabric}
            />
          ))}
          <Model
            name="cloth_roll"
            fabric={fabric}
            position={[3.3, 1.27, 1]}
            rotation-x={-Math.PI / 2}
          />
          <Model
            name="cutter"
            scale={1.05}
            position={[0.9, 1.12, 0.1]}
            animate={(knife, time) => {
              knife.position.x = -0.5 + Math.sin(time * 0.5 + z) * 1.9;
            }}
          />
        </group>
      ))}
      {['denim', 'stripe', 'navy', 'check', 'linen', 'mustard', 'pin'].map(
        (fabric, i) => (
          <Model
            key={fabric}
            name="cloth_roll"
            fabric={fabric}
            position={[-4.7 + i * 0.68, 0, -3.65]}
            rotation={[-0.06, 0.4, 0]}
          />
        ),
      )}
      <Worker x={1.6} z={-0.75} shirt="#e6c37a" />
      <Worker x={-2.2} z={1.55} shirt="#8fc7bb" />
    </>
  );
}

function Table() {
  return (
    <group position-x={0.4}>
      <Box size={[8.4, 0.12, 1.45]} at={[0, 0.88, 0]} color={colors.metal} />
      <Box size={[8.2, 0.1, 1.25]} at={[0, 0.79, 0]} color={colors.dark} />
      {[-3.95, 0, 3.95].map((x) =>
        [-0.525, 0.525].map((z) => (
          <Box
            key={`${x} ${z}`}
            size={[0.1, 0.82, 0.1]}
            at={[x, 0, z]}
            color={colors.dark}
          />
        )),
      )}
    </group>
  );
}

/** Two rows of sewing machines. */
function StitchingRoom() {
  const rows = [
    { z: -2.1, fabrics: ['dots', 'denim', 'stripe', 'check'] },
    { z: 0.55, fabrics: ['pin', 'mustard', 'navy', 'linen'] },
  ];
  return rows.map(({ z, fabrics }, row) =>
    fabrics.map((fabric, i) => {
      const x = -3.9 + i * 2.6;
      return (
        <group key={fabric}>
          <Model
            name="sewing_station"
            fabric={fabric}
            position={[x, 0, z]}
            rotation-y={Math.PI}
            animatePart={(needle, time) => {
              needle.position.y = Math.sin(time * 15 + i * 2 + row) * 0.045;
            }}
          />
          {(i + row) % 2 === 0 && (
            <Worker x={x + 0.3} z={z - 0.95} shirt={shirts[i]!} turn={0} />
          )}
        </group>
      );
    }),
  );
}

/** Big drums that turn, with clothes inside. */
function WashingRoom() {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <Model
          key={i}
          name="washer"
          position={[-4 + i * 2.55, 0, -2.75]}
          animatePart={(drum, time) => {
            drum.rotation.y = time * (1.7 + i * 0.3);
          }}
          inMovingPart={['denim', 'pin', 'stripe', 'dots'].map((fabric, k) => (
            <mesh
              key={fabric}
              material={cloth(fabric)}
              position={[
                Math.cos(k * 1.5) * 0.28,
                0.66,
                Math.sin(k * 1.5) * 0.28,
              ]}
              scale-y={0.6}
            >
              <sphereGeometry args={[0.27, 14, 12]} />
            </mesh>
          ))}
        />
      ))}
      <Worker x={3.5} z={0.1} shirt="#8fc7bb" turn={2.7} />
    </>
  );
}

/** Shirts on a rail, and a table with a light. */
function CheckingRoom() {
  return (
    <>
      {[-4.7, 0.9].map((x) => (
        <group key={x} position={[x, 0, 2.7]}>
          <Post
            radius={0.05}
            height={2.2}
            at={[0, 0, 0]}
            color={colors.metal}
          />
          <Box size={[0.12, 0.08, 1.1]} at={[0, 0, 0]} color={colors.dark} />
        </group>
      ))}
      <group position={[-1.9, 2.2, 2.7]} rotation-z={Math.PI / 2}>
        <Post
          radius={0.045}
          height={5.6}
          at={[0, -2.8, 0]}
          color={colors.metal}
        />
      </group>
      {['stripe', 'navy', 'linen', 'denim', 'check', 'mustard', 'dots'].map(
        (fabric, i) => (
          <Model
            key={fabric}
            name="shirt"
            fabric={fabric}
            position={[-4.25 + i * 0.78, 1, 2.7]}
            rotation-y={0.95}
            animate={(shirt, time) => {
              shirt.rotation.y = 0.95 + Math.sin(time * 0.9 + i) * 0.04;
            }}
          />
        ),
      )}
      <Model name="light_table" position={[3.5, 0, 1.1]} rotation-y={Math.PI} />
      <Box size={[1.1, 0.05, 0.85]} at={[3.6, 0.97, 1.1]} fabric="linen" />
      <Worker x={3.4} z={2.45} shirt="#9fb5da" />
    </>
  );
}

/** Boxes ride over the rollers. */
function PackingRoom() {
  const waiting: [number, number, number][] = [
    [-4.5, 0, 0],
    [-3.4, 0, 0.12],
    [-3.95, 0.66, -0.1],
    [3.2, 0, 0.2],
    [4.4, 0, -0.08],
    [4.35, 0.66, 0.15],
  ];
  return (
    <>
      <Model name="conveyor" position={[0, 0, 1.2]} />
      {[0, 1, 2, 3].map((i) => (
        <Animated
          key={i}
          position={[-3.6 + i * 2.4, 0.93, 1.2]}
          animate={(carton, time) => {
            carton.position.x = 4.2 - ((time * 0.7 + i * 2.1) % 8.4);
          }}
        >
          <Model name="carton" />
        </Animated>
      ))}
      {waiting.map(([x, y, turn]) => (
        <Model
          key={x}
          name="carton"
          position={[x, y, 3.35]}
          rotation-y={turn}
        />
      ))}
      <Worker x={0.6} z={2.6} shirt="#c98aa3" />
    </>
  );
}

/** A truck with the name of the factory. */
function DispatchRoom({ factory }: { factory: Board['factory'] }) {
  const waiting: [number, number, number][] = [
    [4.9, 0, 3.4],
    [4.9, 0.66, 3.4],
    [3.8, 0, 3.5],
  ];
  return (
    <>
      <Model name="truck" position={[-1.05, 0, 1.75]} scale={0.93} />
      <mesh
        position={[-0.5, 2, 2.795]}
        material={truckSign(factory.id, factory.name)}
        receiveShadow
      >
        <planeGeometry args={[3.5, 1.2]} />
      </mesh>
      {waiting.map((position) => (
        <Model
          key={position.join()}
          name="carton"
          position={position}
          rotation-y={0.1}
        />
      ))}
      <Worker x={4.7} z={0.75} shirt="#e6c37a" turn={-1.9} />
    </>
  );
}
