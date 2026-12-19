"use client";

import { Modal } from "./modal";

interface DialogProps {
  open: boolean;
  onClose: () => void;
}

const DIALOG_CLASS = "m-auto max-h-[80svh] w-[min(560px,calc(100vw-32px))]";

export function ContactDialog({ open, onClose }: DialogProps) {
  return (
    <Modal open={open} onClose={onClose} title="Aloqa" className={DIALOG_CLASS}>
      <p className="leading-relaxed text-white/80">
        Telefon raqami va do‘kon manzili tez orada shu yerda e’lon qilinadi.
      </p>
    </Modal>
  );
}
