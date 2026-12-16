
import {
  ArrowUpRight,
  Clock3,
  Play,
} from "lucide-react";

import type { Game } from "@/types/game";

import GameThumbnail from "@/components/games/GameThumbnail";
import GameLaunchLink from "@/components/games/GameLaunchLink";

interface GameCardProps {
  game: Game;
}

const difficultyColors = {
  easy: "text-emerald-400",
  medium: "text-amber-400",
  hard: "text-rose-400",
};

export default function GameCard({
  game,
}: GameCardProps) {
  if (game.status === "draft") {
    return null;
  }

  const isPlayable =
    game.status === "published";

  return (
    <GameLaunchLink
      href={`/games/${game.slug}`}
      launchFullscreen={isPlayable}
      ariaLabel={
        isPlayable
          ? `Play ${game.title}`
          : `View ${game.title} details`
      }
      className="group flex h-full min-w-0 flex-col rounded-2xl border border-border bg-surface p-2 transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 motion-safe:hover:-translate-y-1 sm:p-3"
    >

      <GameThumbnail game={game} />

      <div className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-3">

        <div className="flex min-w-0 items-start justify-between gap-1.5">

          <h3 className="min-w-0 flex-1 wrap-break-word text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-violet-400 sm:text-base">
            {game.title}
          </h3>

          <ArrowUpRight
            size={16}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-muted group-hover:text-violet-400"
          />

        </div>

        <p className="mt-2 line-clamp-2 min-h-9 wrap-break-word text-xs leading-relaxed text-muted">
          {game.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">

          <span className="rounded-md bg-card px-2 py-1 capitalize text-muted">
            {game.category}
          </span>

          <span
            className={`rounded-md bg-card px-2 py-1 capitalize ${difficultyColors[game.difficulty]}`}
          >
            {game.difficulty}
          </span>

        </div>

        <div className="mt-auto pt-3">

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">

            {isPlayable ? (
              <>
                <span className="text-xs font-medium text-emerald-400">
                  Free to Play
                </span>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400">
                  <Play size={13} aria-hidden="true" />
                  Play Now
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
                  <Clock3
                    size={13}
                    aria-hidden="true"
                    className="shrink-0"
                  />
                  Coming Soon
                </span>

                <span className="text-xs font-medium text-violet-400">
                  Details
                </span>
              </>
            )}

          </div>

        </div>

      </div>

    </GameLaunchLink>
  );
}
