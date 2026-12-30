'use client';

import type { Board, Person } from '@track-your-lot/shared';
import Link from 'next/link';
import { useState } from 'react';
import { ConfirmRemove } from './confirm';
import { Face } from './face';
import { Icon } from './icon';
import { PageFrame } from './page-frame';
import { PeopleSkeleton } from './skeletons';
import { PersonForm } from './person-form';
import { FactoryLogo } from './tiles';

export const removeText = (factory: Board['factory']) =>
  `They will no longer be in the list of ${factory.name}.`;

const groups: { role: Person['role']; title: string; does: string }[] = [
  { role: 'owner', title: 'Owner', does: 'Runs the factory' },
  { role: 'manager', title: 'Managers', does: 'Plans the lots' },
  { role: 'supervisor', title: 'Supervisors', does: 'Free for a step' },
  { role: 'worker', title: 'Workers', does: 'Helps on the floor' },
];

export function PeoplePage({ factoryId }: { factoryId: string }) {
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Person>();
  return (
    <PageFrame
      factoryId={factoryId}
      what="the people"
      skeleton={<PeopleSkeleton />}
    >
      {(board) => (
        <>
          <header className="mb-7 flex flex-wrap items-center gap-4">
            <FactoryLogo
              factoryId={board.factory.id}
              className="size-14 rounded-2xl"
            />
            <div className="flex-1">
              <h1 className="big text-[28px] leading-[1.15]">People</h1>
              <p className="mt-1.5 text-[15px] text-muted">
                {board.people.length} at {board.factory.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="go flex h-11 items-center gap-2 rounded-xl px-4 font-semibold"
            >
              <Icon name="plus" />
              Add a person
            </button>
          </header>

          {groups.map(({ role, title, does }) => {
            const people = board.people.filter((p) => p.role === role);
            if (people.length === 0) return null;
            return (
              <section key={role} aria-label={title} className="mb-7">
                <h2 className="mb-3 font-[550]">
                  {title}{' '}
                  <span className="font-normal text-muted">
                    {people.length}
                  </span>
                </h2>
                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {people.map((person) => (
                    <li key={person.id} className="relative">
                      <PersonCard board={board} person={person} does={does} />
                      {role !== 'owner' && (
                        <button
                          type="button"
                          aria-label={`Remove ${person.name}`}
                          data-tip="Remove"
                          onClick={() => setRemoving(person)}
                          className="quiet touch tip absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-muted"
                        >
                          <Icon name="bin" size={18} />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          <p className="text-[13px] text-muted">
            The people are made up. A role says what someone does. The demo has
            no logins, so it does not limit what you can click.
          </p>
          {removing && (
            <ConfirmRemove
              factoryId={factoryId}
              path={`/people/${removing.id}`}
              name={removing.name}
              text={removeText(board.factory)}
              onClose={() => setRemoving(undefined)}
            />
          )}
          {adding && (
            <PersonForm
              factoryId={factoryId}
              onClose={() => setAdding(false)}
            />
          )}
        </>
      )}
    </PageFrame>
  );
}

function PersonCard({
  board,
  person,
  does,
}: {
  board: Board;
  person: Person;
  does: string;
}) {
  const stages = board.stages.filter((s) => s.supervisor.id === person.id);
  const keys = stages.map((stage) => stage.key);
  const lots = board.lots.filter((lot) => keys.includes(lot.currentStage));
  return (
    <Link
      href={`/factories/${board.factory.id}/people/${person.id}`}
      className="raised lift flex items-center gap-4 rounded-2xl p-3.5 pr-14"
    >
      <Face face={person.face} size={64} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-semibold">
          {person.name}
        </span>
        {stages.length === 0 && <span className="text-muted">{does}</span>}
        {stages.map(({ key, name, icon }) => (
          <span key={key} className="mt-0.5 flex items-center gap-2">
            <span className="text-accent">
              <Icon name={icon} />
            </span>
            <span className="truncate first-letter:uppercase">{name}</span>
          </span>
        ))}
        {stages.length > 0 && (
          <span className="mt-0.5 block text-[13px] text-muted">
            {lots.length} {lots.length === 1 ? 'lot' : 'lots'} now
          </span>
        )}
      </span>
    </Link>
  );
}
