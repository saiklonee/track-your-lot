import type { Person } from '@track-your-lot/shared';
import Image from 'next/image';

/** A person's picture in a circle. The name always stands next to it. */
export function Face({ face, size }: { face: Person['face']; size: number }) {
  return (
    <Image
      src={`/people/${face}.webp`}
      alt=""
      width={size}
      height={size}
      unoptimized
      // The pictures are small, so all of them load at once.
      loading="eager"
      className="block shrink-0 rounded-full bg-white"
      style={{ width: size, height: size }}
    />
  );
}
