"use client";

import { useRef } from "react";

import { cn } from "@/lib/utils/cn";

type Props = {
  id: string;
  /** Visually hidden label, e.g. “Search the gallery”. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

/** Rounded search input with an icon, a clear button that keeps focus, and Escape to clear. */
export function SearchField({ id, label, value, onChange, placeholder, className }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div role="search" className={cn("relative w-full", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-secondary-text"
      >
        <svg viewBox="0 0 24 24" className="h-[1.1rem] w-[1.1rem]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4 4" strokeLinecap="round" />
        </svg>
      </span>
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.preventDefault();
            onChange("");
          }
        }}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        className="min-h-12 w-full rounded-full border border-subtle-border bg-white py-3 pr-12 pl-11 font-sans text-[0.95rem] text-navy-text shadow-[var(--shadow-soft)] transition-[border-color,box-shadow] duration-[var(--motion-fast)] placeholder:text-secondary-text/70 hover:border-turquoise/60 focus-visible:border-neon/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute inset-y-0 right-1.5 my-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-secondary-text transition-colors duration-[var(--motion-fast)] hover:bg-pale-blue hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neon"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
