"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  className: string;
  children: ReactNode;
}

/** Native dialog: the browser provides the focus trap, Escape handling and top layer. */
export function Modal({ open, title, onClose, className, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`border border-white/10 bg-coal text-white ${className}`}
    >
      {open && (
        <div className="flex h-full flex-col p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-wide text-lg font-semibold">{title}</h2>
            <button
              type="button"
              aria-label="Yopish"
              onClick={onClose}
              className="-mr-2 grid size-10 place-items-center text-white/70 hover:text-pink-soft"
            >
              <X size={19} strokeWidth={1.6} />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
