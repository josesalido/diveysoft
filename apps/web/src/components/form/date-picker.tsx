import { useEffect, useRef } from "react";
import flatpickr from "flatpickr";
import { Spanish } from "flatpickr/dist/l10n/es.js";
import "flatpickr/dist/flatpickr.css";
import Label from "./Label";
import { CalenderIcon } from "../../icons";
import Hook = flatpickr.Options.Hook;
import DateOption = flatpickr.Options.DateOption;

type PropsType = {
  id: string;
  name?: string;
  mode?: "single" | "multiple" | "range" | "time";
  onChange?: Hook | Hook[];
  onValueChange?: (value: string) => void;
  defaultDate?: DateOption;
  value?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
};

export default function DatePicker({
  id,
  name,
  mode,
  onChange,
  onValueChange,
  label,
  defaultDate,
  value,
  placeholder,
  disabled,
}: PropsType) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const flatPickrRef = useRef<flatpickr.Instance | null>(null);
  const onChangeRef = useRef<Hook | Hook[] | undefined>(onChange);
  const onValueChangeRef = useRef<((value: string) => void) | undefined>(onValueChange);

  useEffect(() => {
    onChangeRef.current = onChange;
    onValueChangeRef.current = onValueChange;
  }, [onChange, onValueChange]);

  useEffect(() => {
    if (!inputRef.current) return;

    const handleChange: Hook = (selectedDates, currentDateString, instance, data) => {
      onValueChangeRef.current?.(currentDateString);

      if (Array.isArray(onChangeRef.current)) {
        onChangeRef.current.forEach((hook) => hook(selectedDates, currentDateString, instance, data));
        return;
      }

      onChangeRef.current?.(selectedDates, currentDateString, instance, data);
    };

    const flatPickr = flatpickr(inputRef.current, {
      mode: mode || "single",
      static: true,
      monthSelectorType: "static",
      dateFormat: "Y-m-d",
      defaultDate,
      locale: {
        ...Spanish,
        firstDayOfWeek: 1,
      },
      onChange: handleChange,
    });

    flatPickrRef.current = Array.isArray(flatPickr) ? flatPickr[0] ?? null : flatPickr;

    return () => {
      if (!Array.isArray(flatPickr)) {
        flatPickr.destroy();
      }
      flatPickrRef.current = null;
    };
  }, [mode, defaultDate]);

  useEffect(() => {
    if (!flatPickrRef.current || value === undefined) return;

    if (value) {
      flatPickrRef.current.setDate(value, false);
      return;
    }

    flatPickrRef.current.clear(false);
  }, [value]);

  return (
    <div>
      {label && <Label htmlFor={id}>{label}</Label>}

      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={name}
          disabled={disabled}
          placeholder={placeholder}
          className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3  dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30  bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700  dark:focus:border-brand-800"
        />

        <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
          <CalenderIcon className="size-6" />
        </span>
      </div>
    </div>
  );
}
