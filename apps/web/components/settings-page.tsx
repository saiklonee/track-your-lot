'use client';

import {
  lastStage,
  mostStages,
  type Board,
  type FactoryRequest,
  type Stage,
} from '@track-your-lot/shared';
import { useState } from 'react';
import { useChangeBoard } from '../lib/use-board';
import { Busy } from './busy';
import { ConfirmRemove } from './confirm';
import { Face } from './face';
import { FactoryBuilding } from './factory-building';
import { Icon } from './icon';
import { fieldClass } from './modal';
import { PageFrame } from './page-frame';
import { SettingsSkeleton } from './skeletons';
import { StageForm } from './stage-form';
import { toast } from './toast';

export function SettingsPage({ factoryId }: { factoryId: string }) {
  return (
    <PageFrame
      factoryId={factoryId}
      what="the settings"
      skeleton={<SettingsSkeleton />}
    >
      {(board) => (
        <>
          <h1 className="big mb-5 text-[28px] leading-[1.15]">
            Factory settings
          </h1>
          <FactoryBuilding factory={board.factory} />
          <div className="mt-8 grid items-start gap-8 xl:grid-cols-[1fr_340px]">
            <Steps board={board} />
            <NameForm key={factoryId} factory={board.factory} />
          </div>
        </>
      )}
    </PageFrame>
  );
}

function Steps({ board }: { board: Board }) {
  const [open, setOpen] = useState<{ stage?: Stage }>();
  const [removing, setRemoving] = useState<Stage>();
  const isFull = board.stages.length >= mostStages;
  return (
    <section aria-labelledby="steps">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="steps" className="big text-[20px]">
            Steps
          </h2>
          <p className="text-muted">
            Every lot goes through these from top to bottom.
          </p>
        </div>
        <button
          type="button"
          disabled={isFull}
          onClick={() => setOpen({})}
          className="go flex h-11 items-center gap-2 rounded-xl px-4 font-semibold"
        >
          <Icon name="plus" />
          {isFull ? `${mostStages} steps is the most` : 'Add a step'}
        </button>
      </div>

      <ol className="outlined rounded-2xl bg-col px-4">
        {board.stages.map((stage, i) => {
          const lots = board.lots.filter((l) => l.currentStage === stage.key);
          return (
            <li
              key={stage.key}
              className="flex items-center gap-3.5 border-line py-3 not-last:border-b"
            >
              <span className="w-4 text-muted">{i + 1}</span>
              <span className="raised grid size-10 shrink-0 place-items-center rounded-xl text-accent">
                <Icon name={stage.icon} size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold first-letter:uppercase">
                  {stage.name}
                </span>
                <span className="block text-[13px] text-muted">
                  {lots.length} {lots.length === 1 ? 'lot' : 'lots'} now
                </span>
              </span>
              <span className="flex w-32 items-center gap-2.5 max-sm:w-auto">
                <Face face={stage.supervisor.face} size={34} />
                <span className="truncate max-sm:sr-only">
                  {stage.supervisor.name}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Change ${stage.name}`}
                data-tip="Change"
                onClick={() => setOpen({ stage })}
                className="quiet touch tip grid size-10 place-items-center rounded-xl text-muted"
              >
                <Icon name="pencil" />
              </button>
              {/* Dispatch always stays, so it has an empty place here. */}
              {stage.key === lastStage ? (
                <span className="-ml-3 w-10" />
              ) : (
                <button
                  type="button"
                  aria-label={`Remove ${stage.name}`}
                  data-tip="Remove"
                  onClick={() => setRemoving(stage)}
                  className="quiet touch tip -ml-3 grid size-10 place-items-center rounded-xl text-muted"
                >
                  <Icon name="bin" />
                </button>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-[13px] text-muted">
        A lot that is already past a new step does not go back to it. Dispatch
        always comes last.
      </p>
      {removing && (
        <ConfirmRemove
          factoryId={String(board.factory.id)}
          path={`/stages/${removing.key}`}
          name={removing.name}
          text="New lots skip this step. The history of old lots keeps it."
          onClose={() => setRemoving(undefined)}
        />
      )}
      {open && (
        <StageForm
          board={board}
          stage={open.stage}
          onClose={() => setOpen(undefined)}
        />
      )}
    </section>
  );
}

function NameForm({ factory }: { factory: Board['factory'] }) {
  const change = useChangeBoard(String(factory.id));
  const [form, setForm] = useState<FactoryRequest>({
    name: factory.name,
    city: factory.city,
  });
  const set = (part: Partial<FactoryRequest>) => {
    setForm({ ...form, ...part });
    change.reset();
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        change.mutate(
          { method: 'PUT', path: '', body: form },
          { onSuccess: () => toast('Saved the name and place.') },
        );
      }}
    >
      <h2 className="big mb-4 text-[20px]">Name and place</h2>
      <label className="block font-[550]">
        Factory name
        <input
          required
          maxLength={40}
          value={form.name}
          onChange={(event) => set({ name: event.target.value })}
          className={fieldClass}
        />
      </label>
      <label className="mt-4 block font-[550]">
        City
        <input
          required
          maxLength={40}
          value={form.city}
          onChange={(event) => set({ city: event.target.value })}
          className={fieldClass}
        />
      </label>
      <button
        type="submit"
        disabled={change.isPending}
        className="raised mt-5 h-11 rounded-xl px-4 font-semibold"
      >
        {change.isPending ? <Busy>Saving</Busy> : 'Save the name'}
      </button>
      <p role="alert" className="mt-2 min-h-5 text-[13px] font-semibold">
        {change.error?.message}
      </p>
    </form>
  );
}
