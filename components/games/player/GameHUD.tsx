"use client";

import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";

import SnakeDigits from "./SnakeDigits";
import type { GameState } from "@/core/game-sdk";

interface GameHUDProps {
  snakeTheme?: boolean;
  showStats?: boolean;
  state: GameState;
  score: number;
  highScore: number;
  remainingTime: number | null;
  soundEnabled: boolean;
  isFullscreen: boolean;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
}

const BUTTON_CLASS =
  "pointer-events-auto flex h-11 w-11 " +
  "shrink-0 items-center justify-center " +
  "rounded-xl border border-white/15 " +
  "bg-slate-900/80 text-white backdrop-blur " +
  "transition hover:bg-slate-700 " +
  "disabled:opacity-40";

export default function GameHUD({
  snakeTheme = false,
  showStats = true,
  state,
  score,
  highScore,
  remainingTime,
  soundEnabled,
  isFullscreen,
  onPause,
  onResume,
  onRestart,
  onToggleSound,
  onToggleFullscreen,
}: GameHUDProps) {
  const isRunning = state === "running";
  const isPaused = state === "paused";
  const canControl = isRunning || isPaused;

  return (
    <div
      className={
        "pointer-events-none flex flex-wrap " +
        "items-center justify-between gap-2"
      }
    >
      <div className="flex flex-wrap gap-2">
        {showStats && (
          <>
        <Stat label="Score" value={score} snakeTheme={snakeTheme} />
        <Stat label="Best" value={highScore} snakeTheme={snakeTheme} />
        {remainingTime !== null && (
          <Stat
            label="Time"
            value={`${remainingTime}s`}
            danger={remainingTime <= 10}
          />
        )}
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={BUTTON_CLASS}
          onClick={onToggleSound}
          disabled={!canControl}
          aria-label={soundEnabled ? "Mute sound" : "Enable sound"}
        >
          {snakeTheme ? (
            <span
              aria-hidden="true"
              className="h-full w-full"
              style={{
                background: `url(/games/snake/ui/buttons/sound_${soundEnabled ? "on" : "off"}-step8.webp) center/contain no-repeat`,
              }}
            />
          ) : soundEnabled ? (
            <Volume2 size={19} />
          ) : (
            <VolumeX size={19} />
          )}
        </button>

        <button
          type="button"
          className={BUTTON_CLASS}
          onClick={isRunning ? onPause : onResume}
          disabled={!canControl}
          aria-label={isRunning ? "Pause game" : "Resume game"}
        >
          {snakeTheme ? (
            <span
              aria-hidden="true"
              className="h-full w-full"
              style={{
                background: `url(/games/snake/ui/buttons/${isRunning ? "pause" : "resume"}-step8.webp) center/contain no-repeat`,
              }}
            />
          ) : isRunning ? (
            <Pause size={19} />
          ) : (
            <Play size={19} />
          )}
        </button>

        {!isFullscreen && (
          <button
            type="button"
            className={BUTTON_CLASS}
            onClick={onRestart}
            disabled={!canControl && state !== "game-over"}
            aria-label="Restart game"
          >
            {snakeTheme ? (
              <span
                aria-hidden="true"
                className="h-full w-full"
                style={{
                  background: "url(/games/snake/ui/buttons/restart-step8.webp) center/contain no-repeat",
                }}
              />
            ) : (
              <RotateCcw size={19} />
            )}
          </button>
        )}

        <button
          type="button"
          className={BUTTON_CLASS}
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        >
          {isFullscreen ? <Minimize size={19} /> : <Maximize size={19} />}
        </button>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  danger = false,
  snakeTheme = false,
}: {
  label: string;
  value: number | string;
  danger?: boolean;
  snakeTheme?: boolean;
}) {
  return (
    <div
      className={
        "min-w-16 rounded-lg border " +
        "border-white/10 bg-slate-900/80 " +
        "px-3 py-1.5 backdrop-blur"
      }
    >
      <p
        className={
          "text-[10px] font-semibold " +
          "uppercase tracking-wider text-slate-400"
        }
      >
        {label}
      </p>
      <p
        className={
          "text-sm font-bold tabular-nums " +
          (danger ? "text-red-400" : "text-white")
        }
      >
        {snakeTheme && typeof value === "number" ? (
          <SnakeDigits value={value} />
        ) : (
          value
        )}
      </p>
    </div>
  );
}
