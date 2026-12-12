
import type { Game } from "@/types/game";

import type {
  GameFilters,
  GameSortOption,
} from "@/types/game-filter";

import {
  DEFAULT_GAME_FILTERS,
} from "@/constants/game-filters";

function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .trim();
}

export function matchesGameQuery(
  game: Game,
  query: string
): boolean {
  const normalizedQuery = normalizeText(query);

  if (!normalizedQuery) {
    return true;
  }

  const searchableText = normalizeText(
    [
      game.title,
      game.description,
      game.category,
      game.type,
      game.difficulty,
      game.engine,
      ...game.tags,
    ].join(" ")
  );

  const searchTerms = normalizedQuery.split(/\s+/);

  return searchTerms.every((term) =>
    searchableText.includes(term)
  );
}

export function filterGames(
  games: readonly Game[],
  filters: GameFilters
): Game[] {
  return games.filter((game) => {
    // Never show draft games publicly.
    if (game.status === "draft") {
      return false;
    }

    if (!matchesGameQuery(game, filters.query)) {
      return false;
    }

    if (
      filters.type !== "all" &&
      game.type !== filters.type
    ) {
      return false;
    }

    if (
      filters.category !== "all" &&
      game.category !== filters.category
    ) {
      return false;
    }

    if (
      filters.difficulty !== "all" &&
      game.difficulty !== filters.difficulty
    ) {
      return false;
    }

    if (
      filters.status !== "all" &&
      game.status !== filters.status
    ) {
      return false;
    }

    return true;
  });
}

function getReleaseTimestamp(game: Game): number {
  if (!game.releaseDate) {
    return 0;
  }

  const timestamp = Date.parse(game.releaseDate);

  return Number.isFinite(timestamp)
    ? timestamp
    : 0;
}

function compareTitles(a: Game, b: Game): number {
  return a.title.localeCompare(
    b.title,
    "en",
    {
      numeric: true,
      sensitivity: "base",
    }
  );
}

export function sortGames(
  games: readonly Game[],
  sort: GameSortOption
): Game[] {
  const sortedGames = [...games];

  switch (sort) {
    case "name-asc":
      return sortedGames.sort(compareTitles);

    case "name-desc":
      return sortedGames.sort(
        (a, b) => compareTitles(b, a)
      );

    case "latest":
      return sortedGames.sort(
        (a, b) =>
          getReleaseTimestamp(b) -
            getReleaseTimestamp(a) ||
          compareTitles(a, b)
      );

    case "featured":
      return sortedGames.sort(
        (a, b) =>
          Number(b.featured) -
            Number(a.featured) ||
          compareTitles(a, b)
      );

    case "popular":
      return sortedGames.sort(
        (a, b) =>
          Number(b.popular) -
            Number(a.popular) ||
          compareTitles(a, b)
      );

    case "recommended":
    default:
      return sortedGames.sort((a, b) => {
        const playableDifference =
          Number(b.status === "published") -
          Number(a.status === "published");

        const featuredDifference =
          Number(b.featured) -
          Number(a.featured);

        const popularDifference =
          Number(b.popular) -
          Number(a.popular);

        return (
          playableDifference ||
          featuredDifference ||
          popularDifference
        );
      });
  }
}

export function discoverGames(
  games: readonly Game[],
  filters: GameFilters
): Game[] {
  const filteredGames = filterGames(
    games,
    filters
  );

  return sortGames(
    filteredGames,
    filters.sort
  );
}

export function countActiveFilters(
  filters: GameFilters
): number {
  let count = 0;

  if (filters.query.trim()) count++;
  if (filters.type !== "all") count++;
  if (filters.category !== "all") count++;
  if (filters.difficulty !== "all") count++;
  if (filters.status !== "all") count++;

  if (
    filters.sort !== DEFAULT_GAME_FILTERS.sort
  ) {
    count++;
  }

  return count;
}
