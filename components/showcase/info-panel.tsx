"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useShop } from "@/components/shop-provider";
import { COMPONENT_IDS, PC_COMPONENTS, type ComponentId } from "@/lib/components-data";
import { formatUzs } from "@/lib/format";

const NAV_BUTTON =
  "grid size-11 place-items-center text-white/70 transition-colors hover:text-pink-soft";

export function InfoPanel({ id }: { id: ComponentId }) {
  const { select, add, cart } = useShop();
  const component = PC_COMPONENTS[id];
  const index = COMPONENT_IDS.indexOf(id);
  const quantity = cart[id] ?? 0;
  const heading = useRef<HTMLHeadingElement>(null);

  const step = (offset: number) =>
    select(COMPONENT_IDS[(index + offset + COMPONENT_IDS.length) % COMPONENT_IDS.length]);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [id]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") select(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [select]);

  return (
    <aside
      aria-labelledby="panel-title"
      className="panel-in absolute inset-x-0 bottom-0 z-20 flex max-h-[56svh] flex-col border-t border-pink/60 bg-coal/80 backdrop-blur-2xl [--panel-x:0] [--panel-y:40px] lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[440px] lg:border-l lg:border-t-0 lg:border-white/10 lg:pt-[72px] lg:[--panel-x:40px] lg:[--panel-y:0]"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-1 lg:px-6 lg:py-2">
        <div className="flex">
          <button type="button" className={NAV_BUTTON} aria-label="Oldingi komponent" onClick={() => step(-1)}>
            <ArrowLeft size={18} strokeWidth={1.6} />
          </button>
          <button type="button" className={NAV_BUTTON} aria-label="Keyingi komponent" onClick={() => step(1)}>
            <ArrowRight size={18} strokeWidth={1.6} />
          </button>
        </div>
        <button type="button" className={NAV_BUTTON} aria-label="Panelni yopish" onClick={() => select(null)}>
          <X size={20} strokeWidth={1.6} />
        </button>
      </div>

      <div key={id} className="panel-in flex-1 overflow-y-auto overscroll-contain px-6 py-6 lg:px-9 lg:py-8">
        <h2
          ref={heading}
          id="panel-title"
          tabIndex={-1}
          className="font-wide text-balance text-2xl font-bold leading-tight outline-none lg:text-[28px]"
        >
          {component.name}
        </h2>
        <p className="mt-4 leading-relaxed text-white/75">{component.description}</p>
        <dl className="mt-6 border-t border-white/10 lg:mt-8">
          {component.specs.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-6 border-b border-white/10 py-3 text-sm">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="border-t border-white/10 px-6 py-4 lg:px-9 lg:py-6">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm text-muted">Namunaviy narx</span>
          <span className="font-wide text-xl font-semibold tabular-nums lg:text-2xl">
            {formatUzs(component.samplePriceUzs)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => add(id)}
          className="mt-4 h-12 w-full bg-pink font-semibold text-ink transition-colors hover:bg-pink-soft"
        >
          Savatga qo‘shish{quantity > 0 && ` (${quantity})`}
        </button>
      </div>
    </aside>
  );
}
