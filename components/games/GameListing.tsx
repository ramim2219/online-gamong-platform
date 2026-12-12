
"use client";

import { useSearchParams } from "next/navigation";

import type { Game } from "@/types/game";

import GameGrid from "@/components/games/GameGrid";
import GameTypeTabs from "@/components/games/GameTypeTabs";

import EmptyState from "@/components/shared/EmptyState";

interface GameListingProps {
  games: Game[];
}

export default function GameListing({
  games,
}: GameListingProps) {
  const searchParams = useSearchParams();

  const type = searchParams.get("type");
  const category = searchParams.get("category");
  const sort = searchParams.get("sort");

  let filteredGames = games.filter(
    (game) => game.status !== "draft"
  );

  // Filter by game type
  if (type === "2d" || type === "3d") {
    filteredGames = filteredGames.filter(
      (game) => game.type === type
    );
  }

  // Filter by category
  if (category) {
    filteredGames = filteredGames.filter(
      (game) => game.category === category
    );
  }

  // Homepage collection links
  if (sort === "featured") {
    filteredGames = filteredGames.filter(
      (game) =>
        game.featured &&
        game.status === "published"
    );
  }

  if (sort === "popular") {
    filteredGames = filteredGames.filter(
      (game) =>
        game.popular &&
        game.status === "published"
    );
  }

  if (sort === "newest") {
    filteredGames = filteredGames
      .filter(
        (game) =>
          game.status === "published" &&
          Boolean(game.releaseDate)
      )
      .sort((a, b) =>
        (b.releaseDate ?? "").localeCompare(
          a.releaseDate ?? ""
        )
      );
  }

  return (
    <div className="space-y-6">

      <GameTypeTabs />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            Game Collection
          </h2>

          {category && (
            <p className="mt-1 text-sm capitalize text-muted">
              Category: {category}
            </p>
          )}
        </div>

        <span
          aria-live="polite"
          className="text-sm text-muted"
        >
          {filteredGames.length}{" "}
          {filteredGames.length === 1
            ? "game"
            : "games"}{" "}
          found
        </span>
      </div>

      {filteredGames.length > 0 ? (
        <GameGrid games={filteredGames} />
      ) : (
        <EmptyState
          title="No games found"
          description="There are no games available in this collection yet. Explore our other games."
          actionLabel="Browse All Games"
          actionHref="/games"
        />
      )}

    </div>
  );
}
