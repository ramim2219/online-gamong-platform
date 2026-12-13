
"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  className?: string;
  onSearch?: () => void;
}

export default function SearchBar({
  className = "",
  onSearch,
}: SearchBarProps) {
  const router = useRouter();

  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const normalizedQuery = query.trim();

    const params = new URLSearchParams();

    if (normalizedQuery) {
      params.set("q", normalizedQuery);
    }

    router.push(
      normalizedQuery
        ? `/search?${params.toString()}`
        : "/search"
    );

    onSearch?.();
  }

  function clearSearch() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`relative flex w-full min-w-0 items-center ${className}`}
    >

      <Search
        size={18}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 text-muted"
      />

      <input
        suppressHydrationWarning
        ref={inputRef}
        type="search"
        value={query}
        maxLength={100}
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) =>
          setQuery(event.target.value)
        }
        placeholder="Search games..."
        aria-label="Search games"
        className="h-12 w-full min-w-0 rounded-xl border border-border bg-card pl-10 pr-24 text-base text-foreground outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 md:text-sm"
      />

      {query && (
        <button
          type="button"
          onClick={clearSearch}
          aria-label="Clear search"
          className="absolute right-12 flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:text-foreground"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}

      <button
        type="submit"
        aria-label="Submit search"
        className="absolute right-1 flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white transition-colors hover:bg-primary-hover"
      >
        <Search size={18} aria-hidden="true" />
      </button>

    </form>
  );
}
