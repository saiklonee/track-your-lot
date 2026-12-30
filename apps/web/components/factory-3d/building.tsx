import type { Room } from '../../lib/floor-plan';
import { colors, plain } from './materials';
import { Box, Post } from './model';

const range = (from: number, to: number, step: number) =>
  Array.from(
    { length: Math.ceil((to - from) / step) },
    (_, i) => from + i * step,
  );

/** The floors, the walls and the aisle, with the route painted on it. */
export function Building({ rooms, half }: { rooms: Room[]; half: number }) {
  return (
    <>
      <Box
        size={[half * 2 + 1.5, 0.6, 24]}
        at={[0, -0.95, 0]}
        color="#222a28"
      />
      <Box
        size={[half * 2 + 0.5, 0.3, 4.2]}
        at={[0, -0.33, 0]}
        color="#4c5855"
      />

      {rooms.map(({ stage, side, x, z }) => (
        <group key={stage.key} position={[x, 0, z]}>
          <Box size={[11.6, 0.4, 8.6]} at={[0, -0.4, 0]} color={colors.floor} />
          {/* Only the back walls are high, so that you can look inside. */}
          <Box
            size={[11.6, side < 0 ? 2.5 : 0.35, 0.25]}
            at={[0, 0, side * 4.15]}
            color={colors.wall}
          />
          <Box
            size={[0.25, side < 0 ? 1.5 : 0.35, 8.4]}
            at={[-5.7, 0, 0]}
            color={colors.wall}
          />
          <Box size={[0.25, 0.35, 8.4]} at={[5.7, 0, 0]} color={colors.wall} />
        </group>
      ))}

      <Route half={half} />
      <End x={1.65 - half} z={-0.95} color="#8bb8ff" />
      <End x={1.65 - half} z={0.95} color="#f1f4f3" />
    </>
  );
}

/** A line of stitches with arrows: right along the back, left along the front. */
function Route({ half }: { half: number }) {
  return (
    <>
      {[-0.8, 0.8].map((lane) => (
        <group key={lane}>
          {range(3.15 - half, half - 6.15, 1.1).map((x) => (
            <Box
              key={x}
              size={[0.62, 0.05, 0.13]}
              at={[x, -0.03, lane]}
              color={colors.route}
              shadow={false}
            />
          ))}
          {range(4.75 - half, half - 8, 6.9).map((x) => (
            <mesh
              key={x}
              position={[x, 0.02, lane]}
              rotation-y={lane < 0 ? Math.PI / 2 : -Math.PI / 2}
              material={plain(colors.route)}
            >
              <cylinderGeometry args={[0.5, 0.5, 0.06, 3]} />
            </mesh>
          ))}
        </group>
      ))}
      {[-0.35, 0.35].map((z) => (
        <Box
          key={z}
          size={[0.13, 0.05, 0.4]}
          at={[half - 5.75, -0.03, z]}
          color={colors.route}
          shadow={false}
        />
      ))}
    </>
  );
}

/** The pad and pole where the route starts or ends. */
function End({ x, z, color }: { x: number; z: number; color: string }) {
  return (
    <>
      <Post radius={0.82} height={0.1} at={[x, -0.03, z]} color={color} />
      <Post radius={0.55} height={0.05} at={[x, 0.06, z]} color="#2a3331" />
      <Post radius={0.05} height={1.5} at={[x, 0, z]} color={color} />
    </>
  );
}
