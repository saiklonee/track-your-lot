'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Sidebar } from './sidebar';

type Places = { top: HTMLElement | null; middle: HTMLElement | null };

const PlacesContext = createContext<Places>({ top: null, middle: null });

/** The sidebar, and next to it the page. Another page changes only what is next to it. */
export function FactoryFrame({
  factoryId,
  children,
}: {
  factoryId: string;
  children: ReactNode;
}) {
  const [top, setTop] = useState<HTMLElement | null>(null);
  const [middle, setMiddle] = useState<HTMLElement | null>(null);
  return (
    <div className="flex min-h-dvh flex-col p-2 lg:h-dvh lg:min-h-[620px] lg:flex-row">
      <Sidebar factoryId={factoryId} topRef={setTop} middleRef={setMiddle} />
      <PlacesContext value={{ top, middle }}>{children}</PlacesContext>
    </div>
  );
}

/** Puts something of a page in the sidebar, such as the search of the factory floor. */
export function InSidebar({
  place,
  children,
}: {
  place: keyof Places;
  children: ReactNode;
}) {
  const element = useContext(PlacesContext)[place];
  return element && createPortal(children, element);
}
