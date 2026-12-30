'use client';

import {
  faces,
  roles,
  type Person,
  type PersonRequest,
} from '@track-your-lot/shared';
import { useState } from 'react';
import { useChangeBoard } from '../lib/use-board';
import { Choices } from './choices';
import { Face } from './face';
import { fieldClass, FormButtons, Modal } from './modal';
import { toast } from './toast';

/** Adds a person, or changes one. */
export function PersonForm({
  factoryId,
  person,
  onClose,
}: {
  factoryId: string;
  person?: Person;
  onClose: () => void;
}) {
  const change = useChangeBoard(factoryId);
  const [form, setForm] = useState<PersonRequest>({
    name: person?.name ?? '',
    role: person?.role ?? 'supervisor',
    face: person?.face ?? 'crop',
  });
  const path = person ? `/people/${person.id}` : '/people';

  return (
    <Modal
      title={person ? `Change ${person.name}` : 'Add a person'}
      onClose={onClose}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          change.mutate(
            { method: person ? 'PUT' : 'POST', path, body: form },
            {
              onSuccess: () => {
                onClose();
                toast(`${person ? 'Saved' : 'Added'} ${form.name}.`);
              },
            },
          );
        }}
      >
        <label className="font-[550]">
          Name
          <input
            required
            maxLength={40}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            className={fieldClass}
          />
        </label>

        {person?.role === 'owner' ? (
          <p className="mt-4 text-muted">
            The owner of a factory can not get another role here.
          </p>
        ) : (
          <Choices
            label="Role"
            choices={roles
              .filter((role) => role !== 'owner')
              .map((role) => ({ value: role, name: role }))}
            value={form.role}
            onChange={(role) => setForm({ ...form, role })}
          />
        )}

        <fieldset className="mt-4">
          <legend className="mb-2 font-[550]">Picture</legend>
          <div className="flex flex-wrap gap-2.5">
            {faces.map((face, i) => (
              <label
                key={face}
                className="relative cursor-pointer rounded-full outline-offset-2 has-checked:outline-2 has-checked:outline-accent has-focus-visible:outline-2 has-focus-visible:outline-ink"
              >
                <input
                  type="radio"
                  name="face"
                  aria-label={`Picture ${i + 1}`}
                  checked={form.face === face}
                  onChange={() => setForm({ ...form, face })}
                  className="sr-only"
                />
                <Face face={face} size={52} />
              </label>
            ))}
          </div>
        </fieldset>

        <FormButtons change={change} onCancel={onClose} />
      </form>
    </Modal>
  );
}
