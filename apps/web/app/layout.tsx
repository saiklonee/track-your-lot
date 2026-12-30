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

// Runs before the first paint, so that the light theme does not flash dark.
const readTheme = `try{document.documentElement.dataset.theme=localStorage.getItem('theme')==='light'?'light':'dark'}catch{}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={monaSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: readTheme }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
