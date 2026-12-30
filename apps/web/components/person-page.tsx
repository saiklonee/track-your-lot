'use client';

import type { Board, Person } from '@track-your-lot/shared';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ConfirmRemove } from './confirm';
import { Face } from './face';
import { Icon } from './icon';
import { LotCard } from './lot-card';
import { PageFrame } from './page-frame';
import { PersonSkeleton } from './skeletons';
import { removeText } from './people-page';
import { PersonForm } from './person-form';
import { FactoryLogo } from './tiles';

/** The profile of one person: the owner, a supervisor or anyone else. */
export function PersonPage({
  factoryId,
  personId,
}: {
  factoryId: string;
  personId: string;
}) {
  return (
    <PageFrame
      factoryId={factoryId}
      what="the profile"
      skeleton={<PersonSkeleton />}
    >
      {(board) => {
        const person = board.people.find((p) => String(p.id) === personId);
        return (
          <>
            <Link
              href={`/factories/${factoryId}/people`}
              className="quiet touch mb-4 flex h-9 items-center gap-2 self-start rounded-[10px] px-2.5 text-muted"
            >
              <Icon name="back" />
              All people
            </Link>
            {person ? (
              <Profile board={board} person={person} />
            ) : (
              <p className="m-auto text-base">
                This person is not in this factory.
              </p>
            )}
          </>
        );
      }}
    </PageFrame>
  );
}

function Profile({ board, person }: { board: Board; person: Person }) {
  const [open, setOpen] = useState<'edit' | 'remove'>();
  const router = useRouter();
  const { factory, totals } = board;
  const base = `/factories/${factory.id}`;
  const stages = board.stages.filter((s) => s.supervisor.id === person.id);

  return (
    <>
      <header className="garment-tile relative flex items-end gap-x-8 overflow-hidden rounded-[22px] px-6 text-[#151a19] max-sm:flex-col-reverse max-sm:items-start sm:px-9">
        {person.face === 'coffee' ? (
          <Image
            src="/people/coffee-large.webp"
            alt=""
            width={540}
            height={735}
            unoptimized
            priority
            className="-mb-24 w-60 shrink-0 pt-6 max-sm:self-center max-sm:pt-0"
          />
        ) : (
          <span className="shrink-0 py-8 max-sm:pt-0">
            <Face face={person.face} size={176} />
          </span>
        )}
        <div className="min-w-0 flex-1 py-8 sm:self-center">
          <h1 className="big text-[40px] leading-[1.1] break-words">
            {person.name}
          </h1>
          <p className="mt-2 text-base text-[#46514e] capitalize">
            {person.role}
          </p>
          <p className="mt-5 flex items-center gap-3">
            <FactoryLogo
              factoryId={factory.id}
              className="size-10 rounded-[11px]"
            />
            <span>
              <span className="block font-semibold">{factory.name}</span>
              <span className="block text-[13px] text-[#46514e]">
                {factory.city}
              </span>
            </span>
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOpen('edit')}
              className="go flex h-11 items-center gap-2 rounded-xl px-4 font-semibold"
            >
              <Icon name="pencil" />
              Edit profile
            </button>
            {person.role !== 'owner' && (
              <button
                type="button"
                onClick={() => setOpen('remove')}
                className="flex h-11 items-center gap-2 rounded-xl bg-white px-4 font-semibold shadow-[inset_0_0_0_1px_rgb(0_0_0/.16)] transition-colors hover:bg-[#e6eae8]"
              >
                <Icon name="bin" />
                Remove
              </button>
            )}
          </div>
        </div>
      </header>

      {person.role === 'owner' && (
        <section aria-label="The factory today" className="mt-7">
          <h2 className="mb-3 font-[550]">The factory today</h2>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Fact label="Lots in production" value={totals.inProduction} />
            <Fact label="Lots dispatched" value={totals.dispatched} />
            <Fact
              label="Pieces short"
              value={totals.piecesShort}
              short={totals.piecesShort > 0}
            />
            <Fact label="People" value={board.people.length} />
          </dl>
          <p className="mt-4 text-[13px] text-muted">
            This is a sample profile. The demo has no logins.
          </p>
        </section>
      )}

      {stages.map((stage) => {
        const lots = board.lots.filter((l) => l.currentStage === stage.key);
        return (
          <section key={stage.key} aria-label={stage.name} className="mt-7">
            <h2 className="mb-3 flex items-center gap-2 font-[550]">
              <span className="text-accent">
                <Icon name={stage.icon} size={18} />
              </span>
              Looks after {stage.name}
              <span className="font-normal text-muted">
                {lots.length} {lots.length === 1 ? 'lot' : 'lots'} now
              </span>
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3">
              {lots.map((lot) => (
                <LotCard
                  key={lot.id}
                  lot={lot}
                  onChoose={() => router.push(`${base}/lots/${lot.id}/move`)}
                />
              ))}
            </div>
          </section>
        );
      })}

      {person.role === 'supervisor' && stages.length === 0 && (
        <p className="mt-7 text-muted">
          Not looking after a step yet. Choose one in the{' '}
          <Link
            href={`${base}/settings`}
            className="text-accent underline underline-offset-2"
          >
            factory settings
          </Link>
          .
        </p>
      )}

      {open === 'edit' && (
        <PersonForm
          factoryId={String(factory.id)}
          person={person}
          onClose={() => setOpen(undefined)}
        />
      )}
      {open === 'remove' && (
        <ConfirmRemove
          factoryId={String(factory.id)}
          path={`/people/${person.id}`}
          name={person.name}
          text={removeText(factory)}
          onClose={() => setOpen(undefined)}
          onRemoved={() => router.push(`${base}/people`)}
        />
      )}
    </>
  );
}

function Fact({
  label,
  value,
  short = false,
}: {
  label: string;
  value: number;
  short?: boolean;
}) {
  return (
    <div className="outlined rounded-2xl bg-col p-4">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className={`big mt-1 text-[28px] ${short ? 'text-short' : ''}`}>
        {value.toLocaleString('en-IN')}
      </dd>
    </div>
  );
}
