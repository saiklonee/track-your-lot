'use client';

import {
  lastStage,
  stageIcons,
  type Board,
  type Stage,
  type StageRequest,
} from '@track-your-lot/shared';
import { useState } from 'react';
import { useChangeBoard } from '../lib/use-board';
import { Choices } from './choices';
import { Face } from './face';
import { Icon } from './icon';
import { fieldClass, FormButtons, Modal } from './modal';
import { toast } from './toast';

const iconName = (icon: Stage['icon']) => icon.replace('_', ' ');

/** Adds a step to the factory, or changes one. */
export function StageForm({
  board,
  stage,
  onClose,
}: {
  board: Board;
  stage?: Stage;
  onClose: () => void;
}) {
  const change = useChangeBoard(String(board.factory.id));
  const helpers = board.people.filter((person) => person.role !== 'owner');
  // Someone who has no step yet is the best first choice.
  const busy = board.stages.map((s) => s.supervisor.id);
  const free = helpers.find((person) => !busy.includes(person.id));
  const choices = helpers.length > 0 ? helpers : board.people;

  const [form, setForm] = useState<StageRequest>({
    name: stage?.name ?? '',
    icon: stage?.icon ?? 'printing',
    supervisorId: stage?.supervisor.id ?? (free ?? choices[0]!).id,
  });
  const [before, setBefore] = useState(lastStage as string);
  const path = stage ? `/stages/${stage.key}` : '/stages';

  return (
    <Modal
      title={stage ? `Change ${stage.name}` : 'Add a step'}
      onClose={onClose}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          change.mutate(
            stage
              ? { method: 'PUT', path, body: form }
              : { method: 'POST', path, body: { ...form, before } },
            {
              onSuccess: () => {
                onClose();
                toast(`${stage ? 'Saved' : 'Added'} ${form.name}.`);
              },
            },
          );
        }}
      >
        <label className="font-[550]">
          Name
          <input
            required
            maxLength={30}
            placeholder="For example: printing"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            className={`${fieldClass} placeholder:text-muted`}
          />
        </label>

        {!stage && (
          <Choices
            label="Comes right before"
            choices={board.stages.map(({ key, name, icon }) => ({
              value: key,
              name,
              picture: <Icon name={icon} />,
            }))}
            value={before}
            onChange={setBefore}
          />
        )}

        <Choices
          label="Looked after by"
          choices={choices.map(({ id, name, face }) => ({
            value: id,
            name,
            picture: <Face face={face} size={26} />,
          }))}
          value={form.supervisorId}
          onChange={(supervisorId) => setForm({ ...form, supervisorId })}
        />

        <fieldset className="mt-4">
          <legend className="mb-2 font-[550]">Icon</legend>
          <div className="grid grid-cols-6 gap-2">
            {stageIcons.map((icon) => (
              <label
                key={icon}
                title={iconName(icon)}
                className="relative raised grid h-12 cursor-pointer place-items-center rounded-xl text-muted has-checked:text-accent has-checked:outline-2 has-checked:outline-accent has-focus-visible:outline-2 has-focus-visible:outline-ink"
              >
                <input
                  type="radio"
                  name="icon"
                  aria-label={iconName(icon)}
                  checked={form.icon === icon}
                  onChange={() => setForm({ ...form, icon })}
                  className="sr-only"
                />
                <Icon name={icon} size={22} />
              </label>
            ))}
          </div>
        </fieldset>

        <FormButtons change={change} onCancel={onClose} />
      </form>
    </Modal>
  );
}
