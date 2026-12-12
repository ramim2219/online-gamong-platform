
"use client";

import { useId, useState } from "react";

import {
  ChevronDown,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

import type {
  FilterOption,
  GameFilters,
} from "@/types/game-filter";

import {
  GAME_CATEGORY_OPTIONS,
  GAME_DIFFICULTY_OPTIONS,
  GAME_STATUS_OPTIONS,
  GAME_SORT_OPTIONS,
} from "@/constants/game-filters";

// ==========================================
// Reusable Filter Select
// ==========================================

interface FilterSelectProps<T extends string> {
  id: string;
  label: string;
  value: T;
  options: readonly FilterOption<T>[];
  onChange: (value: T) => void;
}

function FilterSelect<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: FilterSelectProps<T>) {
  return (
    <div className="w-full min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-semibold text-muted"
      >
        {label}
      </label>

      <div className="relative min-w-0">
        <select
          id={id}
          value={value}
          onChange={(event) => {
            const selectedOption = options.find(
              (option) =>
                option.value === event.target.value
            );

            if (selectedOption) {
              onChange(selectedOption.value);
            }
          }}
          className="
            h-12 w-full min-w-0
            appearance-none
            rounded-xl
            border border-border
            bg-background
            pl-3 pr-10
            text-base text-foreground
            outline-none
            transition-colors
            hover:border-primary/50
            focus:border-primary
            focus:ring-2 focus:ring-primary/20
            md:text-sm
          "
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-background text-foreground"
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={17}
          aria-hidden="true"
          className="
            pointer-events-none
            absolute right-3 top-1/2
            -translate-y-1/2
            text-muted
          "
        />
      </div>
    </div>
  );
}

// ==========================================
// Game Filter Panel
// ==========================================

interface GameFilterPanelProps {
  filters: GameFilters;
  activeFilterCount: number;
  onChange: (changes: Partial<GameFilters>) => void;
  onReset: () => void;
}

export default function GameFilterPanel({
  filters,
  activeFilterCount,
  onChange,
  onReset,
}: GameFilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  const filterPanelId = useId();

  return (
    <div className="w-full min-w-0">

      {/* Filter Header */}
      <div className="flex min-w-0 items-center justify-between gap-2">

        {/* Desktop Filter Title */}
        <div className="hidden min-w-0 items-center gap-2 md:flex">
          <SlidersHorizontal
            size={18}
            aria-hidden="true"
            className="shrink-0 text-violet-400"
          />

          <h2 className="text-sm font-semibold text-foreground">
            Filters
          </h2>

          {activeFilterCount > 0 && (
            <span
              aria-label={`${activeFilterCount} active filters`}
              className="
                inline-flex h-5 min-w-5
                items-center justify-center
                rounded-full
                bg-primary/15
                px-1.5
                text-xs font-semibold
                text-violet-300
              "
            >
              {activeFilterCount}
            </span>
          )}
        </div>

        {/* Mobile Filter Toggle */}
        <button
          type="button"
          onClick={() =>
            setIsOpen((previous) => !previous)
          }
          aria-expanded={isOpen}
          aria-controls={filterPanelId}
          className="
            flex min-h-11 min-w-0 flex-1
            items-center justify-between gap-2
            rounded-xl
            border border-border
            bg-card
            px-3 py-2
            text-sm font-semibold
            text-foreground
            transition-colors
            hover:border-primary/50
            hover:bg-primary/5
            md:hidden
          "
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal
              size={18}
              aria-hidden="true"
              className="shrink-0 text-violet-400"
            />

            Filters

            {activeFilterCount > 0 && (
              <span
                aria-label={`${activeFilterCount} active filters`}
                className="
                  inline-flex h-5 min-w-5
                  items-center justify-center
                  rounded-full
                  bg-primary/15
                  px-1.5
                  text-xs font-semibold
                  text-violet-300
                "
              >
                {activeFilterCount}
              </span>
            )}
          </span>

          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`
              shrink-0 text-muted
              motion-safe:transition-transform
              motion-safe:duration-200
              ${isOpen ? "rotate-180" : ""}
            `}
          />
        </button>

        {/* Reset Filters */}
        <button
          type="button"
          onClick={onReset}
          disabled={activeFilterCount === 0}
          aria-label="Reset filters"
          className={`
            ${activeFilterCount > 0
              ? "inline-flex"
              : "hidden md:inline-flex"
            }
            min-h-11 shrink-0
            items-center justify-center gap-2
            rounded-lg
            px-3 py-2
            text-xs font-semibold
            text-violet-400
            transition-colors
            hover:bg-primary/10
            hover:text-violet-300
            disabled:cursor-not-allowed
            disabled:opacity-40
          `}
        >
          <RotateCcw
            size={14}
            aria-hidden="true"
          />

          <span className="md:hidden">
            Reset
          </span>

          <span className="hidden md:inline">
            Reset Filters
          </span>
        </button>

      </div>

      {/* Responsive Filter Grid */}
      <div
        id={filterPanelId}
        className={`
          ${isOpen ? "grid" : "hidden"}
          mt-3 min-w-0
          grid-cols-1
          gap-3
          min-[400px]:grid-cols-2
          sm:gap-4
          md:grid!
          md:grid-cols-2
          xl:grid-cols-4
        `}
      >
        <FilterSelect
          id={`${filterPanelId}-category`}
          label="Category"
          value={filters.category}
          options={GAME_CATEGORY_OPTIONS}
          onChange={(category) =>
            onChange({ category })
          }
        />

        <FilterSelect
          id={`${filterPanelId}-difficulty`}
          label="Difficulty"
          value={filters.difficulty}
          options={GAME_DIFFICULTY_OPTIONS}
          onChange={(difficulty) =>
            onChange({ difficulty })
          }
        />

        <FilterSelect
          id={`${filterPanelId}-status`}
          label="Game Status"
          value={filters.status}
          options={GAME_STATUS_OPTIONS}
          onChange={(status) =>
            onChange({ status })
          }
        />

        <FilterSelect
          id={`${filterPanelId}-sort`}
          label="Sort By"
          value={filters.sort}
          options={GAME_SORT_OPTIONS}
          onChange={(sort) =>
            onChange({ sort })
          }
        />
      </div>

    </div>
  );
}

