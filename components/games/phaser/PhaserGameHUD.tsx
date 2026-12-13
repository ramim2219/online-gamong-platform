import type {
  GameState,
} from "@/core/game-sdk";

interface PhaserGameHUDProps {
  state: GameState;
  score: number;
  highScore: number;
}

export default function PhaserGameHUD({
  state,
  score,
  highScore,
}: PhaserGameHUDProps) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      <div className="min-w-0 rounded-xl border border-border bg-card p-3 sm:p-4">
        <p className="text-xs text-muted">
          Game State
        </p>

        <p className="mt-1 break-words text-xs font-bold uppercase text-violet-400 sm:text-base">
          {state}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
        <p className="text-xs text-muted">
          Score
        </p>

        <p className="mt-1 text-xl font-bold text-success sm:text-2xl">
          {score}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
        <p className="text-xs text-muted">
          High Score
        </p>

        <p className="mt-1 text-xl font-bold text-warning sm:text-2xl">
          {highScore}
        </p>
      </div>
    </div>
  );
}