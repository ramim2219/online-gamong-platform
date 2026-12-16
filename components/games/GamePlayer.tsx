
import Link from "next/link";
import NumberTilesLoader from "./player/NumberTilesLoader";

import {
  Gamepad2,
  Clock3,
  ArrowRight,
} from "lucide-react";

import type { Game } from "@/types/game";

import { getGameRegistryEntry } from "@/core/game-loader";

import GamePlayerLoader from "@/components/games/player/GamePlayerLoader";

interface GamePlayerProps {
  game: Game;
}

export default function GamePlayer({
  game,
}: GamePlayerProps) {
  if (game.slug === "number-tiles" && game.status === "published") return <NumberTilesLoader />;

  const isComingSoon =
    game.status === "coming-soon";

  const registryEntry =
    getGameRegistryEntry(game.id);

  if (
    game.status === "published" &&
    registryEntry
  ) {
    return (
      <section
        aria-label={`${game.title} game area`}
        className="w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-surface"
      >
        <div className="flex min-w-0 items-center justify-between gap-2 border-b border-border px-3 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <Gamepad2
              size={20}
              aria-hidden="true"
              className="shrink-0 text-violet-400"
            />
            <span className="min-w-0 wrap-break-word text-sm font-semibold text-foreground">
              {game.title}
            </span>
          </div>
          <span className="shrink-0 rounded-md bg-card px-2.5 py-1 text-xs uppercase text-muted">
            {game.type}
          </span>
        </div>

        <div className="p-3 sm:p-5">
          <GamePlayerLoader
            gameId={registryEntry.id}
            title={game.title}
            description={game.description}
          />
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={`${game.title} game area`}
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-surface"
    >

      <div className="flex min-w-0 items-center justify-between gap-2 border-b border-border px-3 py-3 sm:px-5">

        <div className="flex min-w-0 items-center gap-2">

          <Gamepad2
            size={20}
            aria-hidden="true"
            className="shrink-0 text-violet-400"
          />

          <span className="min-w-0 wrap-break-word text-sm font-semibold text-foreground">
            {game.title}
          </span>

        </div>

        <span className="shrink-0 rounded-md bg-card px-2.5 py-1 text-xs uppercase text-muted">
          {game.type}
        </span>

      </div>

      <div className="relative isolate flex w-full min-w-0 flex-col items-center justify-center overflow-hidden bg-[#090d16] px-4 py-10 text-center sm:min-h-[400px] sm:px-6 sm:py-12 lg:min-h-[460px]">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-48 w-48 rounded-full bg-primary/10 blur-3xl sm:h-64 sm:w-64"
        />

        <div className="relative flex w-full min-w-0 max-w-lg flex-col items-center">

          <div className="mb-5 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-violet-400 sm:mb-6 sm:h-24 sm:w-24 sm:rounded-3xl">

            <Gamepad2
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-8 w-8 sm:h-12 sm:w-12"
            />

          </div>

          <h2 className="text-xl font-bold leading-tight text-foreground sm:text-3xl">
            {isComingSoon
              ? "Game Coming Soon"
              : "Game Player Not Available"}
          </h2>

          <p className="mt-3 max-w-md wrap-break-word text-sm leading-relaxed text-muted">
            {isComingSoon
              ? `${game.title} is currently in development. We are working to bring you an exciting gaming experience.`
              : "The gameplay module has not been connected yet."}
          </p>

          {isComingSoon && (
            <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-400">

              <Clock3 size={15} aria-hidden="true" />

              In Development

            </span>
          )}

          <Link
            href="/games"
            className="touch-target mt-6 inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover sm:w-auto"
          >
            Explore Other Games

            <ArrowRight
              size={16}
              aria-hidden="true"
              className="shrink-0"
            />
          </Link>

        </div>

      </div>

    </section>
  );
}
