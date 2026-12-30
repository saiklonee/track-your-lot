import type { Board } from '@track-your-lot/shared';
import { drawBrand, factoryBrand } from '../lib/looks';

/** The front of the factory: a white hall with the logo, a gate and a truck. */
export function FactoryBuilding({ factory }: { factory: Board['factory'] }) {
  const brand = factoryBrand(factory.id);
  // On the white wall the logo has the colour of its tile.
  const sign = { ...brand, color: brand.background, background: '#eef0ea' };
  return (
    <div
      aria-hidden="true"
      className="relative h-60 shrink-0 overflow-hidden rounded-[22px] bg-linear-to-b from-[#6fb1dc] to-[#b5dcf0] max-sm:h-44"
    >
      <div className="absolute inset-x-[4%] top-7 bottom-9 border-t-[10px] border-[#d5d8d0] bg-[repeating-linear-gradient(90deg,#eef0ea_0_9px,#dcdfd7_9px_11px)] shadow-[inset_0_10px_12px_-8px_rgb(0_0_0/.25)]">
        <div className="flex items-center gap-4 px-[5%] pt-7 max-sm:gap-3 max-sm:pt-4">
          <svg
            viewBox="0 0 24 24"
            className="size-[68px] shrink-0 drop-shadow-[0_2px_1px_rgb(0_0_0/.25)] max-sm:size-11"
            // Safe: the shapes are fixed text from our own file.
            dangerouslySetInnerHTML={{ __html: drawBrand(sign) }}
          />
          <span
            className="big truncate text-[44px] leading-[1.2] [text-shadow:0_2px_1px_rgb(0_0_0/.2)] max-sm:text-[24px]"
            style={{ color: brand.background }}
          >
            {factory.name}
          </span>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-9 bg-linear-to-b from-[#b9bcb6] to-[#9fa39d]" />
      <svg
        viewBox="0 0 520 110"
        className="absolute right-[6%] bottom-5 h-[104px] max-sm:h-[72px]"
      >
        <path d="M300 14h190v10H300z" fill="#b9bdb4" />
        <path d="M312 24h166v72H312z" fill="#15191a" />
        <path d="M312 24h166v14H312z" fill="#3a4143" />
        <path d="M312 29h166M312 34h166" stroke="#20262a" />
        <path d="M398 62h12v14h-12zM418 58h10v18h-10z" fill="#54605f" />
        <path d="M303 64h7v32h-7zM480 64h7v32h-7z" fill="#e9b90f" />
        <path
          d="M303 72h7v7h-7zM303 86h7v7h-7zM480 72h7v7h-7zM480 86h7v7h-7z"
          fill="#1b1f20"
        />
        <ellipse cx="135" cy="101" rx="128" ry="5" fill="#000" opacity=".22" />
        <path d="M12 26h162v62H12z" fill={brand.background} />
        <path d="M12 26h162v6H12z" fill="#fff" opacity=".18" />
        <path d="M178 42h40l16 24v24h-56z" fill="#f4f5f2" />
        <path d="M190 48h25l12 18h-37z" fill="#2a3a46" />
        <path d="M12 88h222v5H12z" fill="#2a2f30" />
        <g fill="#1b1f20">
          <circle cx="46" cy="93" r="11" />
          <circle cx="74" cy="93" r="11" />
          <circle cx="204" cy="93" r="11" />
        </g>
        <g fill="#b9bdb4">
          <circle cx="46" cy="93" r="4.5" />
          <circle cx="74" cy="93" r="4.5" />
          <circle cx="204" cy="93" r="4.5" />
        </g>
        <svg
          x="68"
          y="34"
          width="46"
          height="46"
          viewBox="0 0 24 24"
          dangerouslySetInnerHTML={{ __html: drawBrand(brand) }}
        />
      </svg>
    </div>
  );
}
