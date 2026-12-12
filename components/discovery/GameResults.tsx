
"use client";

import {
  SearchX,
  RotateCcw,
  LayoutGrid,
} from "lucide-react";

import type { Game } from "@/types/game";

import GameGrid from "@/components/games/GameGrid";

interface GameResultsProps {
  games: Game[];
  totalGames: number;
  query: string;
  isSearching: boolean;
  onReset: () => void;
}

export default function GameResults({
  games,
  totalGames,
  query,
  isSearching,
  onReset,
}: GameResultsProps) {
  return (
    <section
      aria-label="Game search results"
      aria-busy={isSearching}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <LayoutGrid
            size={18}
            className="text-violet-400"
          />

          <h2 className="text-lg font-bold text-foreground">
            Game Results
          </h2>
        </div>

        <p
          aria-live="polite"
          className="text-sm text-muted"
        >
          {isSearching ? (
            "Searching..."
          ) : (
            <>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {games.length}
              </span>
              {" "}of {totalGames} games
            </>
          )}
        </p>
      </div>

      {query.trim() && (
        <p className="break-words text-sm text-muted">
          Search results for{" "}
          <span className="font-semibold text-violet-300">
            &quot;{query}&quot;
          </span>
        </p>
      )}

      {games.length > 0 ? (
        <div
          className={
            isSearching
              ? "opacity-70 transition-opacity"
              : "opacity-100 transition-opacity"
          }
        >
          <GameGrid games={games} />
        </div>
      ) : (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-violet-400">
            <SearchX size={32} />
          </div>

          <h3 className="text-xl font-bold text-foreground">
            No Games Found
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
            We couldn&apos;t find any games
            matching your search or filters.
            Try a different search or reset
            your filters.
          </p>

          <button
            type="button"
            onClick={onReset}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            <RotateCcw size={16} />
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
}
