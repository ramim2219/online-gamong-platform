
import {
  Gamepad2,
  Clock3,
  CheckCircle2,
} from "lucide-react";

import type { Game } from "@/types/game";

import {
  gameArtwork,
  categoryArtwork,
} from "@/constants/game-artwork";

interface GameDetailsHeaderProps {
  game: Game;
}

export default function GameDetailsHeader({
  game,
}: GameDetailsHeaderProps) {
  const artwork =
    gameArtwork[game.slug] ??
    categoryArtwork[game.category];

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-4 sm:gap-5 sm:p-6">

      <div
        aria-hidden="true"
        className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br ${artwork.gradient}`}
      >
        <span className="text-4xl">
          {artwork.emoji}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          {game.title}
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          {game.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">

          <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/15 px-3 py-1.5 font-semibold uppercase text-violet-400">
            <Gamepad2 size={14} />
            {game.type}
          </span>

          <span className="rounded-lg bg-card px-3 py-1.5 capitalize text-muted">
            {game.category}
          </span>

          <span className="rounded-lg bg-card px-3 py-1.5 capitalize text-muted">
            {game.difficulty}
          </span>

          {game.status === "published" ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-emerald-400">
              <CheckCircle2 size={14} />
              Available
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 py-1.5 text-amber-400">
              <Clock3 size={14} />
              Coming Soon
            </span>
          )}

        </div>
      </div>
    </section>
  );
}
