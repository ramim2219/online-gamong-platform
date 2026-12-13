
"use client";

import { useMemo } from "react";

import {
  usePathname,
  useSearchParams,
} from "next/navigation";

import type { Game } from "@/types/game";

import {
  DEFAULT_GAME_FILTERS,
} from "@/constants/game-filters";

import {
  parseGameFilters,
  buildGameDiscoveryUrl,
} from "@/lib/game-query";

import {
  discoverGames,
} from "@/lib/game-discovery";

import GameResults from "./GameResults";

interface GameExplorerProps {
  games: Game[];
}

export default function GameExplorer({
  games,
}: GameExplorerProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Keep only the search query.
  const query = useMemo(
    () => parseGameFilters(searchParams).query,
    [searchParams]
  );

  // Exclude draft games.
  const publicGames = useMemo(
    () =>
      games.filter(
        (game) => game.status !== "draft"
      ),
    [games]
  );

  // Show all games by default.
  // Apply only search when a query exists.
  const results = useMemo(() => {
    if (!query.trim()) {
      return publicGames;
    }

    return discoverGames(publicGames, {
      ...DEFAULT_GAME_FILTERS,
      query,
    });
  }, [publicGames, query]);

  function resetSearch() {
    const nextUrl = buildGameDiscoveryUrl(
      pathname,
      {
        ...DEFAULT_GAME_FILTERS,
        query: "",
      }
    );

    window.history.replaceState(
      null,
      "",
      nextUrl
    );
  }

  return (
    <div className="w-full min-w-0">
      <GameResults
        games={results}
        totalGames={publicGames.length}
        query={query}
        isSearching={false}
        onReset={resetSearch}
      />
    </div>
  );
}
