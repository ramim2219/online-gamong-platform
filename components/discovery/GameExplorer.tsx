
"use client";

import { useMemo } from "react";

import {
  usePathname,
  useSearchParams,
} from "next/navigation";

import type { Game } from "@/types/game";
import type { GameFilters } from "@/types/game-filter";

import {
  DEFAULT_GAME_FILTERS,
} from "@/constants/game-filters";

import {
  parseGameFilters,
  buildGameDiscoveryUrl,
} from "@/lib/game-query";

import {
  discoverGames,
  countActiveFilters,
} from "@/lib/game-discovery";

import GameTypeTabs from "./GameTypeTabs";
import GameFilterPanel from "./GameFilterPanel";
import GameResults from "./GameResults";

interface GameExplorerProps {
  games: Game[];
}

export default function GameExplorer({
  games,
}: GameExplorerProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read filters and search query from the URL.
  const filters = useMemo(
    () => parseGameFilters(searchParams),
    [searchParams]
  );

  // Exclude draft games.
  const publicGames = useMemo(
    () => games.filter((game) => game.status !== "draft"),
    [games]
  );

  // Apply search, filters and sorting.
  const results = useMemo(
    () => discoverGames(publicGames, filters),
    [publicGames, filters]
  );

  const activeFilterCount = countActiveFilters(filters);

  function updateFilters(
    changes: Partial<GameFilters>,
    replace = false
  ) {
    const currentParams = new URLSearchParams(
      window.location.search
    );

    const currentFilters = parseGameFilters(currentParams);

    const nextFilters: GameFilters = {
      ...currentFilters,
      ...changes,
    };

    const nextUrl = buildGameDiscoveryUrl(
      pathname,
      nextFilters
    );

    const currentUrl =
      window.location.pathname +
      window.location.search;

    if (nextUrl === currentUrl) {
      return;
    }

    if (replace) {
      window.history.replaceState(null, "", nextUrl);
    } else {
      window.history.pushState(null, "", nextUrl);
    }
  }

  function resetFilters() {
    updateFilters({
      ...DEFAULT_GAME_FILTERS,
    });
  }

  return (
    <div className="w-full min-w-0 space-y-5">

      {/* Game Discovery Controls */}
      <section
        aria-label="Game filters"
        className="
          w-full min-w-0
          space-y-3
          rounded-2xl
          border border-border
          bg-surface
          p-3
          sm:space-y-4 sm:p-5
        "
      >

        {/* Game Type Tabs */}
        <GameTypeTabs
          value={filters.type}
          onChange={(type) => updateFilters({ type })}
        />

        {/* Divider */}
        <div className="h-px w-full bg-border" />

        {/* Responsive Filter Panel */}
        <GameFilterPanel
          filters={filters}
          activeFilterCount={activeFilterCount}
          onChange={updateFilters}
          onReset={resetFilters}
        />

      </section>

      {/* Game Results */}
      <GameResults
        games={results}
        totalGames={publicGames.length}
        query={filters.query}
        isSearching={false}
        onReset={resetFilters}
      />

    </div>
  );
}
