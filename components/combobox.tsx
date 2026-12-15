"use client";

import { useId, useState } from "react";

export function Combobox({
  label,
  options,
  value,
  onChange,
  placeholder,
  allowCustom = false,
}: {
  label: string;
  options: readonly string[] | string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  allowCustom?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const trimmed = value.trim();
  const lower = trimmed.toLowerCase();
  const exact = options.some((option) => option.toLowerCase() === lower);
  const filtered = !lower || exact ? [...options] : options.filter((option) => option.toLowerCase().includes(lower));

  const choose = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <div className="relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
          }}
          onBlur={() => {
            setOpen(false);
            if (!allowCustom && !exact) onChange("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && open) {
              event.stopPropagation();
              setOpen(false);
            }
            if (event.key === "Enter") {
              event.preventDefault();
              const exactMatch = options.find((option) => option.toLowerCase() === lower);
              if (exactMatch) choose(exactMatch);
              else if (filtered.length === 1) choose(filtered[0]);
              else if (allowCustom && trimmed) choose(trimmed);
            }
          }}
          className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-base)] py-3 pl-4 pr-11 text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
        />
        <span aria-hidden="true" className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </div>
      {open && (
        <ul id={`${id}-list`} role="listbox" className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--surface-overlay)] py-1 shadow-panel">
          {filtered.map((option) => (
            <li key={option} role="option" aria-selected={option === value}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
                className={`w-full px-4 py-2.5 text-left text-sm ${option === value ? "bg-[var(--accent-subtle)] text-[var(--accent)]" : "hover:bg-[var(--surface-raised)]"}`}
              >
                {option}
              </button>
            </li>
          ))}
          {allowCustom && trimmed && !exact && (
            <li>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => choose(trimmed)} className="w-full px-4 py-2.5 text-left text-sm text-[var(--accent)]">
                Use “{trimmed}”
              </button>
            </li>
          )}
          {filtered.length === 0 && !(allowCustom && trimmed) && <li className="px-4 py-2.5 text-sm text-[var(--text-muted)]">No matches</li>}
        </ul>
      )}
    </div>
  );
}
