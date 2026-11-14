"use client";

import { useLayoutEffect, useRef } from "react";
import type { InputHTMLAttributes } from "react";
import { maskClock, normalizeClock } from "@/lib/timeUtils";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  value: string;
  onChange: (value: string) => void;
  /** 3 for HH:MM:SS, 2 for MM:SS */
  groups: 2 | 3;
};

/**
 * A time field you type digits into and never colons. Digits fill from the
 * right like a stopwatch, the colons stay put, and backspace drops the last
 * digit. Focusing selects the whole value so the first digit starts fresh.
 */
export function ClockInput({ value, onChange, groups, onFocus, onBlur, ...rest }: Props) {
  const ref = useRef<HTMLInputElement>(null);

  // Keep the caret at the end after each edit: entry always happens on the
  // right, and a caret stranded mid-field would make backspace eat a colon.
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && document.activeElement === el && el.selectionStart === el.selectionEnd) {
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [value]);

  return (
    <input
      {...rest}
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={value}
      onChange={(e) => onChange(maskClock(e.target.value, groups))}
      onFocus={(e) => {
        e.currentTarget.select();
        onFocus?.(e);
      }}
      onBlur={(e) => {
        const tidy = normalizeClock(value);
        if (tidy !== value) onChange(tidy);
        onBlur?.(e);
      }}
    />
  );
}
