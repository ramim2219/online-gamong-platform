"use client";

import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";

import type {
  GameState,
} from "@/core/game-sdk";

interface PhaserGameControlsProps {
  state: GameState;

  soundEnabled: boolean;

  onStart: () => void;

  onPause: () => void;

  onResume: () => void;

  onRestart: () => void;

  onToggleSound: () => void;
}

const buttonClass =
  "touch-target inline-flex min-h-11 items-center " +
  "justify-center gap-2 rounded-xl border " +
  "border-border bg-card px-4 py-2 text-sm " +
  "font-semibold transition-colors " +
  "hover:border-primary disabled:opacity-40";

export default function PhaserGameControls({
  state,
  soundEnabled,
  onStart,
  onPause,
  onResume,
  onRestart,
  onToggleSound,
}: PhaserGameControlsProps) {
  const canRestart =
    state === "running" ||
    state === "paused" ||
    state === "game-over";

  return (
    <div className="flex flex-wrap gap-2">
      {state === "ready" && (
        <button
          type="button"
          onClick={onStart}
          className={`${buttonClass} bg-primary text-white`}
        >
          <Play size={18} />
          Start Game
        </button>
      )}

      {state === "running" && (
        <button
          type="button"
          onClick={onPause}
          className={buttonClass}
        >
          <Pause size={18} />
          Pause
        </button>
      )}

      {state === "paused" && (
        <button
          type="button"
          onClick={onResume}
          className={buttonClass}
        >
          <Play size={18} />
          Resume
        </button>
      )}

      <button
        type="button"
        onClick={onRestart}
        disabled={!canRestart}
        className={buttonClass}
      >
        <RotateCcw size={18} />
        Restart
      </button>

      <button
        type="button"
        onClick={onToggleSound}
        aria-pressed={soundEnabled}
        aria-label={
          soundEnabled
            ? "Mute sound"
            : "Enable sound"
        }
        disabled={
          state === "destroyed" ||
          state === "error"
        }
        className={buttonClass}
      >
        {soundEnabled ? (
          <Volume2 size={18} />
        ) : (
          <VolumeX size={18} />
        )}

        {soundEnabled ? "Sound On" : "Sound Off"}
      </button>
    </div>
  );
}