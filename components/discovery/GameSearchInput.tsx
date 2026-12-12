
"use client";

import {
  Search,
  X,
} from "lucide-react";

interface GameSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  isSearching?: boolean;
}

export default function GameSearchInput({
  value,
  onChange,
  isSearching = false,
}: GameSearchInputProps) {
  return (
    <div className="relative">
      <Search
        size={21}
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
      />

      <input
        type="search"
        value={value}
        maxLength={100}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder="Search games, categories, tags..."
        aria-label="Search games"
        className="h-13 w-full rounded-xl border border-border bg-background pl-12 pr-12 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-card hover:text-foreground"
        >
          <X size={18} />
        </button>
      )}

      {isSearching && (
        <span
          role="status"
          className="sr-only"
        >
          Searching games...
        </span>
      )}
    </div>
  );
}
