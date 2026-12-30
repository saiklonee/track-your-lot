import type { Person } from '@track-your-lot/shared';

/** What every drawn face has: shoulders, neck, ears, head, eyes, nose and mouth. */
function head(skin: string, shade: string, shirt: string) {
  return `<path d="M4 50l4-9 11-4h10l11 4 4 9z" fill="${shirt}" />
<path d="M29 37l11 4 4 9H24V39z" fill="#000" opacity=".12" />
<path d="M19 30h10v8l-5 4-5-4z" fill="${shade}" />
<path d="M12 20h3v7h-3zM33 20h3v7h-3z" fill="${shade}" />
<path d="M14 13l4-4h12l4 4v13l-4 8-4 2.500h-4L18 34l-4-8z" fill="${skin}" />
<path d="M24 9h6l4 4v13l-4 8-4 2.500h-2z" fill="${shade}" opacity=".55" />
<path d="M18 21h3v3.500h-3zM27 21h3v3.500h-3z" fill="#1c1a19" />
<path d="M24 22l2 6h-3z" fill="${shade}" />
<path d="M21 31h6" stroke="#5b2a20" stroke-width="1.4" />`;
}

const brows = (color: string) =>
  `<path d="M17 18.500h5M26 18.500h5" stroke="${color}" stroke-width="1.6" />`;
const shortHair = (color: string) =>
  `<path d="M13 19l-.5-8 5-5.500h13l5 5.5-.5 8-2-6-6-2.5-7 1-5 1.500z" fill="${color}" />${brows(color)}`;

/** Behind the head, for long hair and scarves. */
const back = (color: string, path: string) =>
  `<path d="${path}" fill="${color}" />`;

/** The drawn faces, in the same style as the picture of the owner. */
export const drawnFaces: Record<Exclude<Person['face'], 'coffee'>, string> = {
  cap: `${head('#b97a50', '#955c38', '#3f6fb5')}${brows('#241812')}<path d="M12.5 17l1-8 5-4.500h11L35 9l.5 8z" fill="#1d3f78" /><path d="M11 17h27l3 2.500H11z" fill="#132c57" />`,
  scarf: `${back('#8f3f62', 'M10 16l5-11h18l5 11v18l4 8-18 8-18-8 4-8z')}${head('#d09a6c', '#b27b4f', '#8f3f62')}<path d="M12 28V13l6-6h12l6 6v15l-3-13-9-4-9 4z" fill="#a94f78" /><path d="M13 30l5 6 6 2 6-2 5-6 3 9-14 6-14-6z" fill="#a94f78" />${brows('#3a2318')}`,
  beard: `${head('#a96b45', '#87502f', '#5a7d56')}${shortHair('#1e1613')}<path d="M14 24l3 3 4-1h6l4 1 3-3v4l-4 8-4 2.500h-4L18 36l-4-8z" fill="#1e1613" /><path d="M21 30.500h6" stroke="#c98a6a" stroke-width="1.6" />`,
  bob: `${back('#2a1a14', 'M10 13l5-8h18l5 8v19l-6 2H16l-6-2z')}${head('#dca47a', '#bd8259', '#c8894a')}<path d="M13 20l1-9 5-4h10l5 4 1 9-4-6H21z" fill="#3a251c" />${brows('#2a1a14')}`,
  glasses: `${head('#c98c5f', '#a66c43', '#6a5aa8')}${shortHair('#2b1d17')}<path d="M16 19.800h6.500v5.700H16zM25.5 19.800H32v5.700h-6.500zM22.5 21.500h3" fill="none" stroke="#17181a" stroke-width="1.5" />`,
  braid: `${back('#1f1512', 'M11 13l5-8h16l5 8v13H11z')}${head('#a86a46', '#875032', '#2f8481')}<path d="M13 21l1-10 5-4h5l-3 7zM35 21l-1-10-5-4h-5l3 7z" fill="#2c1d18" /><path d="M34 24l4 3-1 5 2 4-2 5 1 5-4 3-3-4 1-5-2-4 2-5-1-4z" fill="#2c1d18" />${brows('#1f1512')}`,
  turban: `${head('#b98055', '#96613b', '#48566b')}<path d="M14 23l3 3.5 4-1h6l4 1 3-3.500v5l-4 8-4 2.500h-4L18 36l-4-8z" fill="#2a201b" /><path d="M21 30.500h6" stroke="#c98a6a" stroke-width="1.6" /><path d="M11 18l1-10 7-6h10l7 6 1 10-13-5z" fill="#c2452d" /><path d="M11 18l14-11 11 1-12 5zM12 8l8 2 9-8H19z" fill="#9f3522" />`,
  curls: `<g fill="#2a1b16"><circle cx="14" cy="12" r="6" /><circle cx="24" cy="7.5" r="7" /><circle cx="34" cy="12" r="6" /><circle cx="11.5" cy="21" r="5" /><circle cx="36.5" cy="21" r="5" /></g>${head('#c4865a', '#a1673f', '#b5564b')}<g fill="#3b271f"><circle cx="17" cy="11" r="3.8" /><circle cx="24" cy="9.5" r="4" /><circle cx="31" cy="11" r="3.8" /></g>${brows('#2a1b16')}`,
  bun: `<circle cx="24" cy="4.5" r="5" fill="#33221b" />${head('#c08258', '#9d633d', '#4a6db0')}<path d="M12.5 21l1-11 6-4.500h9l6 4.5 1 11-3-7-8.5-5-8.5 5z" fill="#2a1a14" />${brows('#2a1a14')}<path d="M24 15.500v.1" stroke="#a3213f" stroke-width="2.2" stroke-linecap="round" />`,
  grey: `${head('#c48b62', '#a26c46', '#40607d')}${shortHair('#b9bcbb')}<path d="M18 29.500l6-1.5 6 1.5-1 2.500h-10z" fill="#c9cccb" />`,
};
