import type { Person } from '@track-your-lot/shared';
import Image from 'next/image';
import { drawnFaces } from '../lib/faces';

const backgrounds = ['#9cc3ee', '#f0c9a0', '#bfd8c0', '#d9c3ea'];

/** A person's picture in a circle. The name always stands next to it. */
export function Face({ face, size }: { face: Person['face']; size: number }) {
  const style = {
    width: size,
    height: size,
    background: backgrounds[face.length % backgrounds.length],
  };
  const className = 'block shrink-0 overflow-hidden rounded-full';
  if (face === 'coffee') {
    return (
      <Image
        src="/people/coffee.webp"
        alt=""
        width={size}
        height={size}
        unoptimized
        className={className}
        style={style}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={className}
      style={style}
      // Safe: the shapes are fixed text from our own file.
      dangerouslySetInnerHTML={{ __html: drawnFaces[face] }}
    />
  );
}
