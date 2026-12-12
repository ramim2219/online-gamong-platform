
import type {
  FilterOption,
  GameFilters,
} from "@/types/game-filter";

import {
  DEFAULT_GAME_FILTERS,
  GAME_TYPE_OPTIONS,
  GAME_CATEGORY_OPTIONS,
  GAME_DIFFICULTY_OPTIONS,
  GAME_STATUS_OPTIONS,
  GAME_SORT_OPTIONS,
} from "@/constants/game-filters";

interface SearchParamsReader {
  get(name: string): string | null;
}

function readOption<T extends string>(
  value: string | null,
  options: readonly FilterOption<T>[],
  fallback: T
): T {
  const matchedOption = options.find(
    (option) => option.value === value
  );

  return matchedOption?.value ?? fallback;
}

export function parseGameFilters(
  params: SearchParamsReader
): GameFilters {
  return {
    query: (params.get("q") ?? "").slice(0, 100),

    type: readOption(
      params.get("type"),
      GAME_TYPE_OPTIONS,
      DEFAULT_GAME_FILTERS.type
    ),

    category: readOption(
      params.get("category"),
      GAME_CATEGORY_OPTIONS,
      DEFAULT_GAME_FILTERS.category
    ),

    difficulty: readOption(
      params.get("difficulty"),
      GAME_DIFFICULTY_OPTIONS,
      DEFAULT_GAME_FILTERS.difficulty
    ),

    status: readOption(
      params.get("status"),
      GAME_STATUS_OPTIONS,
      DEFAULT_GAME_FILTERS.status
    ),

    sort: readOption(
      params.get("sort"),
      GAME_SORT_OPTIONS,
      DEFAULT_GAME_FILTERS.sort
    ),
  };
}

export function serializeGameFilters(
  filters: GameFilters
): URLSearchParams {
  const params = new URLSearchParams();

  const query = filters.query.trim();

  if (query) {
    params.set("q", query);
  }

  if (filters.type !== "all") {
    params.set("type", filters.type);
  }

  if (filters.category !== "all") {
    params.set("category", filters.category);
  }

  if (filters.difficulty !== "all") {
    params.set(
      "difficulty",
      filters.difficulty
    );
  }

  if (filters.status !== "all") {
    params.set("status", filters.status);
  }

  if (
    filters.sort !== DEFAULT_GAME_FILTERS.sort
  ) {
    params.set("sort", filters.sort);
  }

  return params;
}

export function buildGameDiscoveryUrl(
  pathname: string,
  filters: GameFilters
): string {
  const queryString =
    serializeGameFilters(filters).toString();

  return queryString
    ? `${pathname}?${queryString}`
    : pathname;
}
