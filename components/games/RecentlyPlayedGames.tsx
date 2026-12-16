"use client";

import {
  useMemo,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import GameLaunchLink from "@/components/games/GameLaunchLink";
import {
  Clock3,
  Gamepad2,
  History,
  Trash2,
  Trophy,
} from "lucide-react";

import type { Game } from "@/types/game";
import {
  clearRecentlyPlayed,
  getRecentlyPlayedSnapshot,
  removeRecentlyPlayed,
  subscribeRecentlyPlayed,
  type RecentlyPlayedRecord,
  getGameHighScore,
} from "@/core/storage";

import GameThumbnail from "@/components/games/GameThumbnail";

interface RecentlyPlayedGamesProps {
  games: Game[];
}

export default function RecentlyPlayedGames({
  games,
}: RecentlyPlayedGamesProps) {
  const snapshot = useSyncExternalStore(
    subscribeRecentlyPlayed,
    getRecentlyPlayedSnapshot,
    () => "[]"
  );

  const records = useMemo(
    () => JSON.parse(snapshot) as RecentlyPlayedRecord[],
    [snapshot]
  );

  const gamesBySlug = useMemo(
    () => new Map(games.map((game) => [game.slug, game])),
    [games]
  );

  const entries = records
    .map((record) => ({
      record,
      game: gamesBySlug.get(record.slug),
    }))
    .filter(
      (
        item
      ): item is {
        record: RecentlyPlayedRecord;
        game: Game;
      } => Boolean(item.game && item.game.status !== "draft")
    );

  const handleRemove = (slug: string) => {
    removeRecentlyPlayed(slug);
  };

  const handleClear = () => {
    clearRecentlyPlayed();
  };

  if (entries.length === 0) {
    return (
      <section className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-violet-400">
          <History size={30} />
        </div>
        <h2 className="mt-5 text-xl font-bold text-foreground">
          No games played yet
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
          Games you start will appear here, so you can quickly find and play them again.
        </p>
        <Link
          href="/games"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <Gamepad2 size={17} />
          Explore Games
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {entries.length} {entries.length === 1 ? "game" : "games"} in your history
        </p>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted transition hover:border-red-500/40 hover:text-red-400"
        >
          <Trash2 size={15} />
          Clear History
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {entries.map(({ record, game }) => {
          const highScore = getGameHighScore(game.slug);

          return (
            <article
              key={game.id}
              className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-2 sm:p-3"
            >
              <GameLaunchLink
                href={`/games/${game.slug}`}
                launchFullscreen={game.status === "published"}
                ariaLabel={`Play ${game.title} again`}
                className="group block min-w-0"
              >
                <GameThumbnail game={game} />
                <h2 className="mt-3 line-clamp-1 px-1 text-sm font-bold text-foreground transition-colors group-hover:text-violet-400 sm:text-base">
                  {game.title}
                </h2>
                <p className="mt-1 line-clamp-2 px-1 text-xs leading-relaxed text-muted">
                  {game.description}
                </p>
              </GameLaunchLink>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border px-1 pt-3">
                <span className="inline-flex items-center gap-1 text-xs text-muted">
                  <Clock3 size={13} />
                  {new Date(record.playedAt).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                  <Trophy size={13} />
                  Best: {highScore}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between px-1">
                <span className="text-[11px] text-muted">
                  Played {record.playCount} {record.playCount === 1 ? "time" : "times"}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(game.slug)}
                  aria-label={`Remove ${game.title} from recently played`}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted transition hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 size={13} />
                  Remove
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
