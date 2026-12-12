
"use client";

import {
  Gamepad2,
  Joystick,
  Box,
} from "lucide-react";

import type {
  GameTypeFilter,
} from "@/types/game-filter";

import {
  GAME_TYPE_OPTIONS,
} from "@/constants/game-filters";

interface GameTypeTabsProps {
  value: GameTypeFilter;
  onChange: (value: GameTypeFilter) => void;
}

export default function GameTypeTabs({
  value,
  onChange,
}: GameTypeTabsProps) {
  return (
    <div
      role="group"
      aria-label="Game type"
      className="flex flex-wrap gap-2"
    >
      {GAME_TYPE_OPTIONS.map((option) => {
        const isActive =
          value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() =>
              onChange(option.value)
            }
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
              isActive
                ? "border-primary bg-primary text-white"
                : "border-border bg-card text-muted hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {option.value === "all" && (
              <Gamepad2 size={17} />
            )}

            {option.value === "2d" && (
              <Joystick size={17} />
            )}

            {option.value === "3d" && (
              <Box size={17} />
            )}

            {option.label}
          </button>
        );
      })}
    </div>
  );
}
