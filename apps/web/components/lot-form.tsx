'use client';

import {
  fabrics,
  type Board,
  type NewLotRequest,
} from '@track-your-lot/shared';
import { useState } from 'react';
import { garmentKind, garmentNames } from '../lib/garments';
import { cloth } from '../lib/looks';
import { useChangeBoard } from '../lib/use-board';
import { Choices } from './choices';
import { fieldClass, FormButtons, Modal } from './modal';
import { BuyerLogo, GarmentTile } from './tiles';
import { toast } from './toast';

/** One higher than the highest number, so that nobody has to look it up. */
const nextNumber = (board: Board) =>
  String(
    Math.max(100, ...board.lots.map((lot) => parseInt(lot.lotNumber) || 0)) + 1,
  );

export function LotForm({
  board,
  onClose,
}: {
  board: Board;
  onClose: () => void;
}) {
  const change = useChangeBoard(String(board.factory.id));
  const [form, setForm] = useState({
    lotNumber: nextNumber(board),
    garment: '',
    buyer: '',
    fabric: 'navy' as NewLotRequest['fabric'],
    pieces: '',
  });
  const set = (part: Partial<typeof form>) => setForm({ ...form, ...part });
  const buyers = new Set(board.lots.map((lot) => lot.buyer));

  return (
    <Modal title="Add a lot" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const body = { ...form, pieces: Number(form.pieces) };
          change.mutate(
            { method: 'POST', path: '/lots', body },
            {
              onSuccess: () => {
                onClose();
                toast(`Added lot ${form.lotNumber}.`);
              },
            },
          );
        }}
      >
        {/* Shows how the card will look, while someone types. */}
        <div
          aria-hidden="true"
          className="outlined mb-5 flex items-center gap-4 rounded-2xl bg-col p-3"
        >
          <GarmentTile
            garment={form.garment}
            fabric={form.fabric}
            className="size-[76px] rounded-[14px]"
          />
          <div className="min-w-0 break-words">
            <p className="text-base font-semibold">Lot {form.lotNumber}</p>
            <p className="text-muted">{form.garment || 'Garment'}</p>
            <p className="mt-1.5 flex items-center gap-2 text-[13px]">
              <BuyerLogo buyer={form.buyer} className="size-5 rounded-md" />
              {form.buyer || 'Buyer'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-4 font-[550]">
          <label>
            Lot number
            <input
              required
              maxLength={12}
              pattern="[0-9A-Za-z\-]+"
              title="Letters, numbers and dashes"
              value={form.lotNumber}
              onChange={(event) => set({ lotNumber: event.target.value })}
              className={fieldClass}
            />
          </label>
          <label>
            Pieces
            <input
              required
              type="number"
              inputMode="numeric"
              min={1}
              max={100000}
              placeholder="500"
              value={form.pieces}
              onChange={(event) => set({ pieces: event.target.value })}
              className={`${fieldClass} placeholder:text-muted`}
            />
          </label>
          <fieldset className="col-span-2">
            <legend className="mb-2">Garment</legend>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {garmentNames.map((name) => (
                <label
                  key={name}
                  className="relative flex cursor-pointer flex-col items-center gap-1 rounded-xl py-1.5 text-[13px] text-muted hover:text-ink has-checked:bg-col has-checked:text-ink has-checked:outline-2 has-checked:outline-accent has-focus-visible:outline-2 has-focus-visible:outline-ink"
                >
                  <input
                    type="radio"
                    name="garment"
                    checked={
                      form.garment !== '' &&
                      garmentKind(form.garment) === garmentKind(name)
                    }
                    onChange={() => set({ garment: name })}
                    className="sr-only"
                  />
                  <GarmentTile
                    garment={name}
                    fabric={form.fabric}
                    className="size-11 rounded-[11px]"
                  />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="col-span-2">
            Garment name
            <input
              required
              maxLength={40}
              placeholder="Choose one above, or write: denim shirt"
              value={form.garment}
              onChange={(event) => set({ garment: event.target.value })}
              className={`${fieldClass} placeholder:text-muted`}
            />
          </label>
          <label className="col-span-2">
            Buyer
            <input
              required
              maxLength={40}
              placeholder="The company that ordered it"
              value={form.buyer}
              onChange={(event) => set({ buyer: event.target.value })}
              className={`${fieldClass} placeholder:text-muted`}
            />
          </label>
        </div>

        <Choices
          label="Or one of your buyers"
          choices={[...buyers].map((buyer) => ({
            value: buyer,
            name: buyer,
            picture: <BuyerLogo buyer={buyer} className="size-5 rounded-md" />,
          }))}
          value={form.buyer}
          onChange={(buyer) => set({ buyer })}
        />

        <fieldset className="mt-4">
          <legend className="mb-2 font-[550]">Fabric</legend>
          <div className="flex flex-wrap gap-2">
            {fabrics.map((fabric) => (
              <label
                key={fabric}
                title={fabric}
                className="relative size-11 cursor-pointer rounded-xl outline-offset-2 has-checked:outline-2 has-checked:outline-accent has-focus-visible:outline-2 has-focus-visible:outline-ink"
                style={{ background: cloth[fabric] }}
              >
                <input
                  type="radio"
                  name="fabric"
                  aria-label={fabric}
                  checked={form.fabric === fabric}
                  onChange={() => set({ fabric })}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </fieldset>
        <p className="mt-4 text-[13px] text-muted">
          It starts in {board.stages[0]!.name}.
        </p>

        <FormButtons change={change} onCancel={onClose} />
      </form>
    </Modal>
  );
}
