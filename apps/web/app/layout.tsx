import type { Metadata } from 'next';
import { Mona_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';
import { Providers } from './providers';

const monaSans = Mona_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-mona-sans',
});

export const metadata: Metadata = {
  title: 'TrackYourLot',
  description:
    'See where every lot of garments is on the factory floor, and in which stage pieces went missing.',
};

// Runs before the first paint, so that a light theme or a small sidebar does not flash.
const readSettings = `try{document.documentElement.dataset.theme=localStorage.getItem('theme')==='light'?'light':'dark';document.documentElement.dataset.sidebar=localStorage.getItem('sidebar')==='small'?'small':'full'}catch{}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={monaSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: readSettings }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
