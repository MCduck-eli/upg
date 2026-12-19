"use client";

import { Minus, Plus } from "lucide-react";
import { useShop } from "@/components/shop-provider";
import { COMPONENT_LIST } from "@/lib/components-data";
import { formatUzs } from "@/lib/format";
import { Modal } from "./modal";

const STEP_BUTTON =
  "grid size-9 place-items-center border border-white/15 hover:border-pink hover:text-pink-soft";

export function CartDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cart, add, remove } = useShop();
  const lines = COMPONENT_LIST.flatMap((component) => {
    const quantity = cart[component.id] ?? 0;
    return quantity > 0 ? [{ component, quantity }] : [];
  });
  const total = lines.reduce(
    (sum, { component, quantity }) => sum + component.samplePriceUzs * quantity,
    0,
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Savat"
      className="ml-auto mr-0 h-dvh max-h-none w-[min(440px,100vw)]"
    >
      {lines.length === 0 ? (
        <p className="text-muted">
          Savat hozircha bo‘sh. Komponentni oching va “Savatga qo‘shish” tugmasini bosing.
        </p>
      ) : (
        <>
          <ul className="flex-1 overflow-y-auto">
            {lines.map(({ component, quantity }) => (
              <li
                key={component.id}
                className="flex items-center justify-between gap-4 border-b border-white/[0.07] py-4"
              >
                <div>
                  <p>{component.name}</p>
                  <p className="mt-1 text-sm tabular-nums text-muted">
                    {formatUzs(component.samplePriceUzs)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className={STEP_BUTTON}
                    aria-label={`${component.name}: bittaga kamaytirish`}
                    onClick={() => remove(component.id)}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-4 text-center tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    className={STEP_BUTTON}
                    aria-label={`${component.name}: bittaga ko‘paytirish`}
                    onClick={() => add(component.id)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-white/15 pt-5">
            <p className="flex items-baseline justify-between">
              <span className="text-muted">Jami</span>
              <span className="font-wide text-xl font-semibold tabular-nums">
                {formatUzs(total)}
              </span>
            </p>
            <p className="mt-3 text-sm text-muted">
              Narxlar namunaviy. Buyurtma berish hali ulanmagan.
            </p>
          </div>
        </>
      )}
    </Modal>
  );
}
