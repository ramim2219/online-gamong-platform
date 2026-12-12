
import {
  BookOpen,
  Keyboard,
  CheckCircle2,
} from "lucide-react";

import type { Game } from "@/types/game";

interface GameInstructionsProps {
  game: Game;
}

export default function GameInstructions({
  game,
}: GameInstructionsProps) {
  const instructions =
    game.instructions ?? [];

  const controls =
    game.controls ?? [];

  const features =
    game.features ?? [];

  return (
    <section className="space-y-7 rounded-2xl border border-border bg-surface p-5 sm:p-6">

      <div>
        <h2 className="text-xl font-bold text-foreground">
          About This Game
        </h2>

        <p className="mt-3 text-sm leading-7 text-muted">
          {game.longDescription ??
            game.description}
        </p>
      </div>

      {game.status === "coming-soon" && (
        <p className="rounded-xl border border-amber-500/15 bg-amber-500/5 p-3 text-xs leading-relaxed text-amber-300">
          Gameplay instructions and controls
          are preliminary and may change before release.
        </p>
      )}

      {instructions.length > 0 && (
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <BookOpen
              size={20}
              className="text-violet-400"
            />
            How to Play
          </h2>

          <ol className="mt-4 space-y-3">
            {instructions.map(
              (instruction, index) => (
                <li
                  key={`${index}-${instruction}`}
                  className="flex items-start gap-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-violet-400">
                    {index + 1}
                  </span>

                  <span className="pt-1 text-sm leading-relaxed text-muted">
                    {instruction}
                  </span>
                </li>
              )
            )}
          </ol>
        </div>
      )}

      {controls.length > 0 && (
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Keyboard
              size={21}
              className="text-violet-400"
            />
            Game Controls
          </h2>

          <div className="mt-4 space-y-2">
            {controls.map((control) => (
              <div
                key={`${control.input}-${control.action}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3"
              >
                <kbd className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground">
                  {control.input}
                </kbd>

                <span className="text-sm text-muted">
                  {control.action}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {features.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-foreground">
            {game.status === "coming-soon"
              ? "Planned Game Features"
              : "Game Features"}
          </h2>

          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2 text-sm text-muted"
              >
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-400"
                />

                {feature}
              </li>
            ))}
          </ul>
        </div>
      )}

    </section>
  );
}
