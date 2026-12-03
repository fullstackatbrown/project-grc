"use client";

import { useEffect, useId, useRef } from "react";

type ModalProps = {
  title: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
};

export default function Modal({ title, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[480px] max-w-[95vw] rounded-xl border border-grc-border bg-white p-0 text-grc-text shadow-lg backdrop:bg-grc-navy/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-5 sm:p-8">
        <h2 id={titleId} className="mb-5.5 flex items-center gap-2.5 text-2xl font-bold tracking-tight text-grc-navy">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
