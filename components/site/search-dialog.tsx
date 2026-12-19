"use client";

import { useState } from "react";
import { useShop } from "@/components/shop-provider";
import { COMPONENT_LIST } from "@/lib/components-data";
import { formatUzs } from "@/lib/format";
import { Modal } from "./modal";

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Qidirish"
      className="mx-auto mt-24 max-h-[70vh] w-[min(600px,calc(100vw-32px))]"
    >
      <SearchForm onClose={onClose} />
    </Modal>
  );
}

function SearchForm({ onClose }: { onClose: () => void }) {
  const { explore } = useShop();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const results = COMPONENT_LIST.filter(({ name }) =>
    name.toLowerCase().includes(needle),
  );

  return (
    <>
      <input
        autoFocus
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Komponent nomi"
        placeholder="Masalan, videokarta"
        className="w-full border-b border-white/20 bg-transparent pb-3 text-lg outline-none placeholder:text-white/35 focus:border-pink"
      />
      <ul className="mt-3 overflow-y-auto">
        {results.map(({ id, name, samplePriceUzs }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                onClose();
                explore(id);
              }}
              className="flex w-full items-baseline justify-between gap-4 border-b border-white/[0.07] py-3.5 text-left transition-colors hover:text-pink-soft"
            >
              <span>{name}</span>
              <span className="text-sm tabular-nums text-muted">{formatUzs(samplePriceUzs)}</span>
            </button>
          </li>
        ))}
      </ul>
      {results.length === 0 && (
        <p className="py-6 text-muted">
          “{query}” bo‘yicha komponent topilmadi. Boshqa nom bilan qidirib ko‘ring.
        </p>
      )}
    </>
  );
}
