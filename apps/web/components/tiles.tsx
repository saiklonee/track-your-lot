import { useId } from 'react';
import { garmentKind, garments } from '../lib/garments';
import {
  buyerBrands,
  cloth,
  drawBrand,
  factoryBrand,
  type Brand,
} from '../lib/looks';
import { Icon } from './icon';

/** The garment of a lot, cut from its own fabric. */
export function GarmentTile({
  garment,
  fabric,
  className,
}: {
  garment: string;
  fabric: string;
  className: string;
}) {
  const { outline, lines } = garments[garmentKind(garment)];
  const id = useId();
  return (
    <span
      aria-hidden="true"
      className={`garment-tile relative block shrink-0 ${className}`}
    >
      <span
        className="absolute inset-[6%]"
        style={{ background: cloth[fabric], clipPath: `url(#${id})` }}
      />
      <svg viewBox="0 0 48 48" className="absolute inset-[6%] size-[88%]">
        {/* The size of the cloth counts as 1, so the drawing is made 48 times smaller. */}
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={outline} transform="scale(0.0208333)" />
        </clipPath>
        <g
          fill="none"
          stroke="#101514"
          strokeOpacity=".6"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={outline} />
          <path d={lines} />
        </g>
      </svg>
    </span>
  );
}

function BrandTile({ brand, className }: { brand: Brand; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center ${className}`}
      style={{ background: brand.background }}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-[70%]"
        // Safe: the shapes are fixed text from our own file.
        dangerouslySetInnerHTML={{ __html: drawBrand(brand) }}
      />
    </span>
  );
}

export function FactoryLogo({
  factoryId,
  className,
}: {
  factoryId: number;
  className: string;
}) {
  return <BrandTile brand={factoryBrand(factoryId)} className={className} />;
}

/** The logo of a buyer. A buyer without one gets a tag. */
export function BuyerLogo({
  buyer,
  className,
}: {
  buyer: string;
  className: string;
}) {
  const brand = buyerBrands[buyer];
  if (brand) return <BrandTile brand={brand} className={className} />;
  return (
    <span className={`grid shrink-0 place-items-center ${className}`}>
      <Icon name="tagging" size={14} />
    </span>
  );
}

/** The left half of the logo. The right half is its mirror image. */
const wing =
  'M0 22A22 22 0 0 1 37.6 6.4L110.4 78.6A19 19 0 0 1 110.4 105.4L62 153.5A61.5 61.5 0 0 1 0 92ZM62 153.5H98A9.5 9.5 0 0 1 107.5 163V224A22 22 0 0 1 70.5 239.5L36.6 205.4A19 19 0 0 1 36.6 178.6Z';

export function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-1.5 small:px-0">
      <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[#0e61db]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 246 246"
          fill="#fff"
          aria-hidden="true"
        >
          <path d={wing} />
          <path d={wing} transform="matrix(-1 0 0 1 246 0)" />
        </svg>
      </span>
      <span className="big text-[17px] small:sr-only">TrackYourLot</span>
    </div>
  );
}
