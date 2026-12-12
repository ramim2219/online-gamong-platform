
import type {
  GameCategory,
  GameDifficulty,
  GameType,
} from "@/types/game";

export type GameTypeFilter =
  | "all"
  | GameType;

export type GameCategoryFilter =
  | "all"
  | GameCategory;

export type GameDifficultyFilter =
  | "all"
  | GameDifficulty;

export type GameStatusFilter =
  | "all"
  | "published"
  | "coming-soon";

export type GameSortOption =
  | "recommended"
  | "name-asc"
  | "name-desc"
  | "latest"
  | "featured"
  | "popular";

export interface GameFilters {
  query: string;
  type: GameTypeFilter;
  category: GameCategoryFilter;
  difficulty: GameDifficultyFilter;
  status: GameStatusFilter;
  sort: GameSortOption;
}

export interface FilterOption<T extends string> {
  label: string;
  value: T;
}
