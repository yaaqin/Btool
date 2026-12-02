"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDownIcon } from "@/components/icons";

// Text field with a styled suggestion list, replacing the native <datalist>
// popup. Free text is still allowed: a brand that isn't in `options` is a
// valid value. Styling follows the rest of the workspace: the input uses the
// same field classes, the panel is a card, items match the sort list rows.
export function BrandCombobox({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  inputClassName,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  ariaLabel: string;
  inputClassName: string;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const query = value.trim().toLowerCase();
  // An exact pick shows the whole list again, so it's easy to switch.
  const exact = options.some((o) => o.toLowerCase() === query);
  const filtered = !query || exact ? options : options.filter((o) => o.toLowerCase().includes(query));
  const visible = open && filtered.length > 0;

  function show() {
    const current = filtered.findIndex((o) => o.toLowerCase() === query);
    setActive(Math.max(0, current));
    setOpen(true);
  }

  function pick(option: string) {
    onChange(option);
    setOpen(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!visible) return show();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + filtered.length) % filtered.length);
    } else if (e.key === "Enter" && visible) {
      e.preventDefault();
      pick(filtered[active] ?? filtered[0]);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={visible}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={visible ? `${id}-opt-${active}` : undefined}
        autoComplete="off"
        spellCheck={false}
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={show}
        onClick={show}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className={`${inputClassName} pr-9`}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={ariaLabel}
        // Keep focus in the input; toggling happens on mousedown.
        onMouseDown={(e) => {
          e.preventDefault();
          if (visible) setOpen(false);
          else {
            inputRef.current?.focus();
            show();
          }
        }}
        className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronDownIcon
          className={`h-4 w-4 transition-transform ${visible ? "rotate-180" : ""}`}
        />
      </button>

      {visible && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-20 mt-1 max-h-60 overflow-auto rounded-xl border border-border bg-card p-1 shadow-sm"
        >
          {filtered.map((option, i) => {
            const selected = option.toLowerCase() === query;
            return (
              <li
                key={option}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={selected}
                // mousedown, not click: runs before the input's blur.
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(option);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                  i === active ? "bg-muted" : ""
                } ${selected ? "font-semibold text-primary" : "text-foreground"}`}
              >
                <span className="flex-1">{option}</span>
                {selected && <span aria-hidden>✓</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
