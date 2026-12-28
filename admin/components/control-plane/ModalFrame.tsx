"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function useModalDismiss(open: boolean, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);
}

export function ModalFrame({
  open,
  label,
  onClose,
  accentClass = "border-l-[var(--accent)]",
  maxWidthClass = "max-w-[760px]",
  children
}: {
  open: boolean;
  label: string;
  onClose: () => void;
  accentClass?: string;
  maxWidthClass?: string;
  children: ReactNode;
}) {
  useModalDismiss(open, onClose);
  if (!open) return null;

  return (
    <div
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 p-1.5 sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`my-auto max-h-[92vh] w-full overflow-y-auto overscroll-contain border border-border border-l-2 bg-bg-primary sm:max-h-[90vh] ${accentClass} ${maxWidthClass}`}
      >
        {children}
      </div>
    </div>
  );
}
