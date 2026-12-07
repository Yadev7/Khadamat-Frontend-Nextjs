"use client";

import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export interface SelectOption {
  id: string;
  label: string;
}

interface SelectMenuProps {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon?: ReactNode;
  disabled?: boolean;
  emptyText?: string;
}

export default function SelectMenu({
  label,
  options,
  value,
  onChange,
  placeholder,
  icon,
  disabled = false,
  emptyText,
}: SelectMenuProps) {
  const selected = options.find((option) => option.id === value);

  return (
    <Listbox value={value} onChange={onChange} disabled={disabled}>
      <div className="relative w-full">
        <ListboxButton
          className="group flex min-h-[60px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors hover:bg-brand-50/60 disabled:cursor-not-allowed disabled:opacity-45 dark:hover:bg-white/5"
          aria-label={label}
        >
          {icon && (
            <span className="shrink-0 text-muted transition-colors group-hover:text-brand-600 dark:text-slate-400 dark:group-hover:text-brand-300">
              {icon}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.15em] text-muted dark:text-slate-400">
              {label}
            </span>
            <span
              className={`block truncate text-[15px] ${
                selected
                  ? "font-medium text-ink dark:text-white"
                  : "text-muted/80 dark:text-slate-500"
              }`}
            >
              {selected ? selected.label : placeholder}
            </span>
          </span>
          <ChevronDown
            className="size-3.5 shrink-0 text-muted transition-transform duration-200 group-data-[open]:rotate-180"
            aria-hidden
          />
        </ListboxButton>

        <ListboxOptions
          portal
          anchor="bottom start"
          transition
          modal={false}
          className="z-[120] mt-2 max-h-72 w-[var(--button-width)] min-w-[220px] overflow-auto rounded-xl border border-line bg-white p-1.5 shadow-paper focus:outline-none dark:border-white/10 dark:bg-[#1b1724] [--anchor-gap:0.5rem] data-[leave]:opacity-0 data-[leave]:transition data-[leave]:duration-150"
        >
          {options.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs font-medium text-slate-400">
              {emptyText || placeholder}
            </p>
          ) : (
            options.map((option) => (
              <ListboxOption
                key={option.id}
                value={option.id}
                className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors data-[focus]:bg-brand-50 data-[focus]:text-brand-700 data-[selected]:font-semibold data-[selected]:text-brand-700 dark:text-slate-300 dark:data-[focus]:bg-white/10 dark:data-[selected]:text-brand-300"
              >
                <span className="truncate">{option.label}</span>
                <Check
                  className="size-4 shrink-0 opacity-0 transition-opacity group-data-[selected]:opacity-100"
                  aria-hidden
                />
              </ListboxOption>
            ))
          )}
        </ListboxOptions>
      </div>
    </Listbox>
  );
}
