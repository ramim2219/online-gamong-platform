
"use client";

import {
  AlertCircle,
  Gamepad2,
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from "lucide-react";

import type {
  GameResult,
  GameState,
} from "@/core/game-sdk";

interface GameOverlayProps {
  title: string;
  description: string;
  state: GameState;
  score: number;
  highScore: number;
  result: GameResult | null;
  error: string | null;
  isFullscreen: boolean;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onRetry: () => void;
  onExitFullscreen: () => void;
}

const PRIMARY =
  "flex min-h-11 items-center justify-center " +
  "gap-2 rounded-xl bg-violet-600 px-6 py-3 " +
  "font-semibold text-white hover:bg-violet-500";

const SECONDARY =
  "flex min-h-11 items-center justify-center " +
  "gap-2 rounded-xl border border-white/15 " +
  "bg-slate-800 px-5 py-3 text-sm " +
  "font-semibold text-white hover:bg-slate-700";

export default function GameOverlay({
  title,
  description,
  state,
  score,
  highScore,
  result,
  error,
  isFullscreen,
  onStart,
  onResume,
  onRestart,
  onRetry,
  onExitFullscreen,
}: GameOverlayProps) {
  if (state === "running" && !error) {
    return null;
  }

  const isError =
    Boolean(error) || state === "error";

  return (
    <div
      className={
        "absolute inset-0 z-40 flex " +
        "flex-col items-center justify-center " +
        "overflow-y-auto bg-slate-950/85 " +
        "p-4 text-center text-white " +
        "backdrop-blur-sm"
      }
    >
      <div
        className={
          "flex w-full max-w-sm flex-col " +
          "items-center gap-4"
        }
      >
        {isError ? (
          <>
            <AlertCircle
              size={42}
              className="text-red-400"
            />

            <h2 className="text-xl font-bold">
              Unable to Load Game
            </h2>

            <p className="text-sm text-slate-300">
              {error || "Something went wrong."}
            </p>

            <button
              type="button"
              className={PRIMARY}
              onClick={onRetry}
            >
              <RotateCcw size={18} />
              Try Again
            </button>
          </>
        ) : state === "idle" ? (
          <>
            <Gamepad2
              size={46}
              className="text-violet-400"
            />

            <h2 className="text-2xl font-bold">
              {title}
            </h2>

            <p className="text-sm text-slate-300">
              {description}
            </p>

            <button
              type="button"
              className={PRIMARY}
              onClick={onStart}
            >
              <Play size={19} />
              Play Now
            </button>
          </>
        ) : state === "initializing" ||
          state === "ready" ? (
          <>
            <LoaderCircle
              size={42}
              className={
                "animate-spin text-violet-400"
              }
            />

            <h2 className="text-lg font-bold">
              Loading Game...
            </h2>

            <p className="text-sm text-slate-400">
              Preparing your game session.
            </p>
          </>
        ) : state === "paused" ? (
          <>
            <Pause
              size={42}
              className="text-violet-400"
            />

            <h2 className="text-2xl font-bold">
              Game Paused
            </h2>

            <button
              type="button"
              className={PRIMARY}
              onClick={onResume}
            >
              <Play size={18} />
              Resume
            </button>

            <button
              type="button"
              className={SECONDARY}
              onClick={onRestart}
            >
              <RotateCcw size={18} />
              Restart
            </button>
          </>
        ) : state === "game-over" ? (
          <>
            <Trophy
              size={46}
              className="text-amber-400"
            />

            <h2 className="text-2xl font-bold">
              Game Over
            </h2>

            <div className="grid w-full grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-800 p-3">
                <p className="text-sm text-slate-400">
                  Score
                </p>

                <p className="text-2xl font-bold">
                  {result?.score ?? score}
                </p>
              </div>

              <div className="rounded-xl bg-slate-800 p-3">
                <p className="text-sm text-slate-400">
                  Best Score
                </p>

                <p className="text-2xl font-bold">
                  {result?.highScore ?? highScore}
                </p>
              </div>
            </div>

            {result?.isNewHighScore && (
              <p className="font-semibold text-amber-400">
                New High Score!
              </p>
            )}

            <button
              type="button"
              className={PRIMARY}
              onClick={onRestart}
            >
              <RotateCcw size={18} />
              Play Again
            </button>
          </>
        ) : (
          <p>Game session unavailable.</p>
        )}

        {isFullscreen && (
          <button
            type="button"
            className={SECONDARY}
            onClick={onExitFullscreen}
          >
            Exit Fullscreen
          </button>
        )}
      </div>
    </div>
  );
}
