'use client';

import { Canvas } from '@react-three/fiber';
import { useQuery } from '@tanstack/react-query';
import type { Board, Lot, Stage } from '@track-your-lot/shared';
import { useMemo, useRef, useState } from 'react';
import type { Group } from 'three';
import { cartsPerRoom, halfWidth, planRooms } from '../../lib/floor-plan';
import { Icon } from '../icon';
import { Loading3D } from '../loading-3d';
import { Problem } from '../messages';
import { Building } from './building';
import { Cart } from './cart';
import { LabelMover, Labels } from './labels';
import { loadModels } from './load-models';
import { Merged } from './merged';
import { ModelsContext, StillContext } from './model';
import { SceneWithOutline } from './outline';
import { Rooms } from './rooms';
import { Lights, View } from './view';

interface Props {
  factory: Board['factory'];
  lots: Lot[];
  stages: Stage[];
  chosenId: number | undefined;
  onChoose: (lotId: number) => void;
  onShowBoard: () => void;
}

// Without a graphics card, 3D is so slow that the board is better.
const canShow3D = () =>
  document
    .createElement('canvas')
    .getContext('webgl2', { failIfMajorPerformanceCaveat: true }) !== null;

/** The factory in 3D. This file and Three.js load only when someone opens it. */
export default function Factory3D(props: Props) {
  const [works] = useState(canShow3D);
  const [ready, setReady] = useState(false);
  const models = useQuery({
    queryKey: ['3d-models'],
    queryFn: loadModels,
    enabled: works,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  if (!works) {
    return (
      <div role="alert" className="m-auto p-6 text-center">
        <p className="mb-4 text-base">This device cannot show 3D.</p>
        <button
          type="button"
          onClick={props.onShowBoard}
          className="raised touch h-10 rounded-[11px] px-4 font-semibold"
        >
          Show the board
        </button>
      </div>
    );
  }
  if (models.isError) {
    return (
      <Problem
        error={new Error('The 3D models did not load.')}
        onRetry={() => models.refetch()}
      />
    );
  }
  return (
    <div className="relative flex min-h-[60dvh] flex-1 flex-col">
      {models.data && (
        <ModelsContext value={models.data}>
          <Scene
            // Other steps need another building, so it is made again.
            key={props.stages.map(({ key, icon }) => key + icon).join()}
            {...props}
            onReady={() => setReady(true)}
          />
        </ModelsContext>
      )}
      {!ready && (
        <div className="absolute inset-0 z-10 flex">
          <Loading3D />
        </div>
      )}
    </div>
  );
}

function Scene({
  factory,
  lots,
  stages,
  chosenId,
  onChoose,
  onShowBoard,
  onReady,
}: Props & { onReady: () => void }) {
  const carts = useRef(new Map<number, Group>());
  const labels = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<number>();
  const [resets, setResets] = useState(0);
  const [still] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const rooms = useMemo(() => planRooms(stages), [stages]);
  const half = halfWidth(stages.length);
  const inRooms = stages.flatMap(({ key }) =>
    lots
      .filter((lot) => lot.currentStage === key)
      .slice(0, cartsPerRoom)
      .map((lot, place) => ({ lot, place })),
  );

  return (
    <div className="relative min-h-[60dvh] flex-1">
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <Canvas
          flat
          shadows="percentage"
          dpr={[1, 1.5]}
          resize={{ debounce: { scroll: 50, resize: 150 } }}
          camera={{ fov: 26, near: 1, far: 400 }}
        >
          <StillContext value={still}>
            <Lights half={half} />
            <View
              half={half}
              resets={resets}
              panelOpen={chosenId !== undefined}
            />
            {/* The shapes and colours are shared, so they are never thrown away. */}
            <group dispose={null}>
              <Merged>
                <Building rooms={rooms} half={half} />
                <Rooms rooms={rooms} factory={factory} />
              </Merged>
              {inRooms.map(({ lot, place }) => (
                <Cart
                  key={lot.id}
                  ref={(group) => {
                    if (group) carts.current.set(lot.id, group);
                    else carts.current.delete(lot.id);
                  }}
                  lot={lot}
                  rooms={rooms}
                  place={place}
                  onChoose={() => onChoose(lot.id)}
                  onHover={(on) => setHoveredId(on ? lot.id : undefined)}
                />
              ))}
            </group>
            <LabelMover labels={labels} carts={carts} />
            <SceneWithOutline
              carts={carts}
              hoveredId={hoveredId}
              chosenId={chosenId}
              onReady={onReady}
            />
          </StillContext>
        </Canvas>
      </div>

      <Labels
        ref={labels}
        lots={lots}
        rooms={rooms}
        half={half}
        onChoose={onChoose}
        onHover={setHoveredId}
        onShowBoard={onShowBoard}
      />

      <div className="absolute bottom-0 left-0 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setResets(resets + 1)}
          className="raised touch flex h-9 items-center gap-2 rounded-[10px] px-3 font-medium"
        >
          <Icon name="reset" />
          Reset view
        </button>
        <p className="text-[13px] text-muted max-lg:hidden">
          Drag to turn, scroll to zoom, click a cart to open its lot.
        </p>
      </div>
    </div>
  );
}
