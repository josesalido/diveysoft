"use client";

import { Plus } from "lucide-react";

type AddIconButtonProps = {
  label: string;
  onClick: () => void;
  className?: string;
};

export default function AddIconButton({ label, onClick, className = "" }: AddIconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--app-divey-teal)] text-white shadow-[0_8px_20px_rgba(15,95,108,0.18)] transition hover:bg-[var(--app-divey-teal-dark)] focus:outline-hidden focus:ring-3 focus:ring-[rgba(27,138,150,0.22)] sm:h-9 sm:w-9 ${className}`}
    >
      <Plus className="h-5 w-5" strokeWidth={2.5} />
    </button>
  );
}
