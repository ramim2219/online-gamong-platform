
import type {
  FilterOption,
  GameFilters,
  GameTypeFilter,
  GameCategoryFilter,
  GameDifficultyFilter,
  GameStatusFilter,
  GameSortOption,
} from "@/types/game-filter";

export const DEFAULT_GAME_FILTERS: GameFilters = {
  query: "",
  type: "all",
  category: "all",
  difficulty: "all",
  status: "all",
  sort: "recommended",
};

export const GAME_TYPE_OPTIONS: FilterOption<GameTypeFilter>[] = [
  { label: "All Games", value: "all" },
  { label: "2D Games", value: "2d" },
  { label: "3D Games", value: "3d" },
];

export const GAME_CATEGORY_OPTIONS: FilterOption<GameCategoryFilter>[] = [
  { label: "All Categories", value: "all" },
  { label: "Arcade", value: "arcade" },
  { label: "Puzzle", value: "puzzle" },
  { label: "Racing", value: "racing" },
  { label: "Sports", value: "sports" },
  { label: "Board", value: "board" },
  { label: "Casual", value: "casual" },
  { label: "Action", value: "action" },
];

export const GAME_DIFFICULTY_OPTIONS: FilterOption<GameDifficultyFilter>[] = [
  { label: "All Difficulties", value: "all" },
  { label: "Easy", value: "easy" },
  { label: "Medium", value: "medium" },
  { label: "Hard", value: "hard" },
];

export const GAME_STATUS_OPTIONS: FilterOption<GameStatusFilter>[] = [
  { label: "All Statuses", value: "all" },
  { label: "Playable", value: "published" },
  { label: "Coming Soon", value: "coming-soon" },
];

export const GAME_SORT_OPTIONS: FilterOption<GameSortOption>[] = [
  { label: "Recommended", value: "recommended" },
  { label: "Name: A to Z", value: "name-asc" },
  { label: "Name: Z to A", value: "name-desc" },
  { label: "Latest Games", value: "latest" },
  { label: "Featured Games", value: "featured" },
  { label: "Popular Games", value: "popular" },
];

export const SEARCH_DEBOUNCE_DELAY = 300;
