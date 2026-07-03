"use client";

import { ChevronDownIcon } from "@/icons";
import { useState } from "react";

export type ColorPickerOption = {
  id: string;
  bg_color: string;
  text_color: string;
  border_color: string;
};

type ColorPickerProps = {
  colors: ColorPickerOption[];
  value: string;
  onChange: (value: string) => void;
  getLabel: (value: string) => string;
  ariaLabel: string;
};

export default function ColorPicker({
  colors,
  value,
  onChange,
  getLabel,
  ariaLabel,
}: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedColor = colors.find((color) => color.id === value) ?? colors[0];

  if (!selectedColor) {
    return null;
  }

  const selectColor = (colorId: string) => {
    onChange(colorId);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="flex h-11 w-full items-center justify-between gap-3 rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 text-left text-sm text-[var(--app-text-primary)] shadow-theme-xs transition hover:border-[var(--app-divey-aqua)] focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className="h-5 w-5 shrink-0 rounded-full border"
            style={{
              backgroundColor: selectedColor.bg_color,
              borderColor: selectedColor.border_color,
            }}
          />
          <span className="truncate font-medium">{getLabel(selectedColor.id)}</span>
        </span>
        <ChevronDownIcon
          className={`h-5 w-5 shrink-0 text-[var(--app-text-muted)] transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-30 mt-2 rounded-2xl border border-[var(--app-border-soft)] bg-white p-3 shadow-[0_18px_40px_rgba(20,75,90,0.12)]">
          <div className="grid max-h-[260px] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {colors.map((color) => (
              <button
                key={color.id}
                type="button"
                onClick={() => selectColor(color.id)}
                className={`flex min-h-10 items-center gap-2 rounded-xl border px-3 py-2 text-left transition ${
                  color.id === selectedColor.id
                    ? "border-[var(--app-divey-teal)] bg-[#F8FCFD] shadow-theme-xs"
                    : "border-[var(--app-border-soft)] bg-white hover:border-[var(--app-divey-aqua)]"
                }`}
              >
                <span
                  className="h-5 w-5 shrink-0 rounded-full border"
                  style={{ backgroundColor: color.bg_color, borderColor: color.border_color }}
                />
                <span className="truncate text-theme-xs font-medium text-[var(--app-text-primary)]">
                  {getLabel(color.id)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
