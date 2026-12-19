import Image, { type StaticImageData } from "next/image";
import { PRODUCT_IDS, PRODUCTS, TEAM_MEMBERS, type TeamMemberId } from "@/lib/presentation-data";
import alikhon from "@/public/team/alikhon-anvarkhonov.webp";
import bekhruz from "@/public/team/bekhruz-khabibullaev.webp";
import murodjon from "@/public/team/murodjon-abdullaev.webp";
import shaxzod from "@/public/team/shokhzod-kasimov.webp";

const PORTRAITS: Readonly<Record<TeamMemberId, StaticImageData>> = {
  shaxzod,
  murodjon,
  alikhon,
  bekhruz,
};

export function PresentationOverlay() {
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-[calc(72px+2.5svh)] px-5 text-center landscape:inset-x-auto landscape:bottom-[calc(4.5rem+3svh)] landscape:right-0 landscape:top-auto landscape:h-28 landscape:w-[60vw] [@media(max-height:500px)]:landscape:h-16">
        {PRODUCT_IDS.map((id) => (
          <div key={id} data-product={id} className="invisible absolute inset-x-5 top-0">
            <h2 className="font-wide text-[clamp(1.35rem,2.6vw,2.5rem)] font-bold leading-tight">
              {PRODUCTS[id].name}
            </h2>
            <p className="mt-1.5 text-sm text-white/70 md:text-base">{PRODUCTS[id].line}</p>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-16 top-[72px] flex flex-col items-center justify-center gap-[2.5svh] px-5 md:px-10">
        <h2
          data-team-heading
          className="font-wide invisible text-center text-[clamp(1.35rem,2.6vw,2.5rem)] font-bold leading-tight"
        >
          UPGRADE jamoasi
        </h2>
        <ul className="team-grid grid grid-cols-2 gap-2 landscape:grid-cols-4 md:gap-3">
          {TEAM_MEMBERS.map(({ id, name, role }) => (
            <li key={id} data-team-member className="invisible relative overflow-hidden bg-coal">
              <Image src={PORTRAITS[id]} alt="" unoptimized className="size-full object-cover" />
              <div className="team-caption absolute inset-x-0 bottom-0 bg-linear-to-t from-ink via-ink/75 to-transparent px-3 pb-3 pt-12 md:px-4 md:pb-4">
                <p className="text-[13px] font-semibold leading-tight md:text-base">{name}</p>
                <p className="mt-0.5 text-xs text-pink-soft md:text-sm">{role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
