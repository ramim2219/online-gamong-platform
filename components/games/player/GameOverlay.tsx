"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  LoaderCircle,
  X,
} from "lucide-react";

import type {
  GameResult,
  GameState,
} from "@/core/game-sdk";

import SnakeDigits from "./SnakeDigits";

interface GameOverlayProps {
  snakeTheme?: boolean;
  title: string;
  description: string;
  state: GameState;
  score: number;
  highScore: number;
  result: GameResult | null;
  error: string | null;
  isFullscreen: boolean;
  soundEnabled?: boolean;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onRetry: () => void;
  onExitFullscreen: () => void;
  onToggleSound?: () => void;
}

const SECONDARY =
  "rounded-xl border border-white/20 bg-slate-950/70 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800";

type SnakeInfoKey =
  | "about"
  | "howToPlay"
  | "tips"
  | "controls";

const SNAKE_INFO_PANELS: Record<
  SnakeInfoKey,
  {
    label: string;
    buttonImage: string;
    detailImage: string;
    description: string;
  }
> = {
  about: {
    label: "About",
    buttonImage: "/games/snake/ui/buttons/01-about.png",
    detailImage:
      "/games/snake/ui/buttons/about%20game%20details.webp",
    description: "About the Snake game",
  },
  howToPlay: {
    label: "How to Play",
    buttonImage:
      "/games/snake/ui/buttons/02-how%20to%20play.png",
    detailImage:
      "/games/snake/ui/buttons/how%20to%20play%20details.webp",
    description: "Instructions for playing Snake",
  },
  tips: {
    label: "Tips & Tricks",
    buttonImage:
      "/games/snake/ui/buttons/03-tips-and-tricks.png",
    detailImage:
      "/games/snake/ui/buttons/tips%20details.webp",
    description: "Tips and tricks for Snake",
  },
  controls: {
    label: "Controls & Rules",
    buttonImage:
      "/games/snake/ui/buttons/04-controls-and-rules.png",
    detailImage:
      "/games/snake/ui/buttons/controls%20details.webp",
    description: "Snake game controls and rules",
  },
};

function ArtDecoration({
  file,
  label,
}: {
  file: string;
  label: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      style={{
        width: "min(82vw, 390px)",
        aspectRatio: "2.65 / 1",
        backgroundImage: `url(/games/snake/ui/buttons/${file.replaceAll("-", "_")}.png)`,
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundSize: "contain",
      }}
    />
  );
}

function ArtDisplay({
  file,
  label,
  value,
}: {
  file: string;
  label: string;
  value: number;
}) {
  return (
    <div
      role="img"
      aria-label={`${label}: ${value}`}
      className="relative mb-5 block"
      style={{
        width: "min(42vw, 205px)",
        aspectRatio: "2.65 / 1",
        backgroundImage: `url(/games/snake/ui/buttons/${file.replaceAll("-", "_")}.png)`,
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundSize: "contain",
      }}
    >
      <span className="absolute inset-x-0 bottom-0 translate-y-1/2 text-center text-sm font-black text-amber-200 drop-shadow-[0_0_5px_#000]">
        <SnakeDigits value={value} />
      </span>
    </div>
  );
}

function ArtButton({
  file,
  label,
  onClick,
  width = "min(82vw, 390px)",
}: {
  file: string;
  label: string;
  onClick: () => void;
  width?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="block shrink-0 transition-transform hover:scale-[1.035] active:scale-[0.97] focus-visible:outline focus-visible:outline-4 focus-visible:outline-cyan-300"
      style={{
        width,
        aspectRatio: "2.65 / 1",
        backgroundImage: `url(/games/snake/ui/buttons/${file.replaceAll("-", "_")}.png)`,
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundSize: "contain",
      }}
    >
      <span className="sr-only">{label}</span>
    </button>
  );
}

function SnakeInfoButtons({
  onSelect,
}: {
  onSelect: (panel: SnakeInfoKey) => void;
}) {
  const panels: SnakeInfoKey[] = [
    "about",
    "howToPlay",
    "tips",
    "controls",
  ];

  return (
    <div
      role="group"
      aria-label="Snake game information"
      className="grid w-full max-w-[390px] grid-cols-2 gap-2"
    >
      {panels.map((key) => {
        const panel = SNAKE_INFO_PANELS[key];

        return (
          <button
            key={key}
            type="button"
            aria-label={`Open ${panel.label}`}
            onClick={() => onSelect(key)}
            className="group min-w-0 overflow-hidden rounded-xl transition-transform hover:scale-[1.025] active:scale-[0.97] focus-visible:outline focus-visible:outline-4 focus-visible:outline-cyan-300"
          >
            <Image
              src={panel.buttonImage}
              alt={panel.label}
              width={855}
              height={333}
              sizes="(max-width: 640px) 42vw, 190px"
              className="block h-auto w-full"
            />
          </button>
        );
      })}
    </div>
  );
}

function SnakeInfoDialog({
  panelKey,
  onClose,
}: {
  panelKey: SnakeInfoKey;
  onClose: () => void;
}) {
  const panel = SNAKE_INFO_PANELS[panelKey];

  return (
    <div
      className="absolute inset-0 z-[60] flex items-center justify-center bg-transparent p-0"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={panel.label}
        className="relative inline-flex max-h-[96dvh] max-w-[96vw] items-center justify-center"
        onClick={(event) => event.stopPropagation()}
      >
        <Image
          src={panel.detailImage}
          alt={panel.description}
          width={1448}
          height={1086}
          sizes="(max-width: 640px) 96vw, (max-width: 1024px) 90vw, 1100px"
          className="block h-auto max-h-[96dvh] w-auto max-w-[96vw] object-contain"
        />

        <button
          type="button"
          aria-label="Close information"
          onClick={onClose}
          className="absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-4 focus-visible:outline-cyan-300"
          style={{
            top: "max(8px, env(safe-area-inset-top))",
            right: "max(8px, env(safe-area-inset-right))",
          }}
        >
          <Image
            src="/games/snake/ui/buttons/close.png"
            alt=""
            width={240}
            height={245}
            className="h-9 w-9 object-contain"
          />
        </button>
      </section>
    </div>
  );
}

export default function GameOverlay({
  snakeTheme,
  title,
  description,
  state,
  score,
  highScore,
  result,
  error,
  isFullscreen,
  soundEnabled = true,
  onStart,
  onResume,
  onRestart,
  onRetry,
  onExitFullscreen,
  onToggleSound,
}: GameOverlayProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeInfo, setActiveInfo] =
    useState<SnakeInfoKey | null>(null);

  useEffect(() => {
    if (!activeInfo) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setActiveInfo(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeInfo]);

  if (state === "running" && !error) return null;

  const isError = Boolean(error) || state === "error";
  const gameOver = state === "game-over";
  const background = gameOver
    ? "gameover-background.webp"
    : "menu-background.webp";

  return (
    <div
      style={
        snakeTheme
          ? {
              backgroundImage: `linear-gradient(#02061788,#020617aa),url(/games/snake/backgrounds/${background})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
      className="absolute inset-0 z-40 flex flex-col items-center justify-center overflow-y-auto bg-slate-950/90 p-3 text-center text-white backdrop-blur-sm"
    >
      <div
        aria-hidden={Boolean(activeInfo)}
        style={activeInfo ? { visibility: "hidden" } : undefined}
        className="flex w-full max-w-lg flex-col items-center gap-2"
      >
        {isError ? (
          <>
            <AlertCircle size={42} className="text-red-400" />
            <h2 className="text-xl font-bold">Game Unavailable</h2>
            <p className="text-sm text-slate-300">
              {error || "Something went wrong."}
            </p>
            <button
              type="button"
              className={SECONDARY}
              onClick={onRetry}
            >
              Try Again
            </button>
          </>
        ) : state === "idle" ? (
          <>
            {snakeTheme && (
              <p className="text-xs font-black tracking-[.3em] text-emerald-200">
                ENDLESS CYBER JUNGLE
              </p>
            )}
            <h2 className="text-2xl font-black text-white drop-shadow-lg">
              {title}
            </h2>
            <p className="max-w-sm text-sm text-slate-200">
              {description}
            </p>

            {snakeTheme ? (
              <>
                <ArtButton
                  file="play-now"
                  label="Play Now"
                  onClick={onStart}
                />

                <SnakeInfoButtons onSelect={setActiveInfo} />

                <div className="flex w-full items-center justify-center gap-2">
                  <ArtButton
                    file="settings"
                    label="Settings"
                    width="min(42vw, 205px)"
                    onClick={() => setSettingsOpen(true)}
                  />
                  <ArtDisplay
                    file="high-score"
                    label="High Score"
                    value={highScore}
                  />
                </div>
              </>
            ) : (
              <button
                type="button"
                className={SECONDARY}
                onClick={onStart}
              >
                Play Now
              </button>
            )}
          </>
        ) : state === "initializing" || state === "ready" ? (
          <>
            <LoaderCircle
              size={42}
              className="animate-spin text-emerald-300"
            />
            <h2 className="text-lg font-bold">Loading Game...</h2>
            <p className="text-sm text-slate-300">
              Preparing your game session.
            </p>
          </>
        ) : state === "paused" ? (
          <>
            <h2 className="text-2xl font-black text-white">
              GAME PAUSED
            </h2>
            {snakeTheme ? (
              <>
                <ArtButton
                  file="resume"
                  label="Resume"
                  onClick={onResume}
                />
                <ArtButton
                  file="restart"
                  label="Restart"
                  onClick={onRestart}
                />
                <ArtButton
                  file="settings"
                  label="Settings"
                  width="min(65vw, 300px)"
                  onClick={() => setSettingsOpen(true)}
                />
                <SnakeInfoButtons onSelect={setActiveInfo} />
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={SECONDARY}
                  onClick={onResume}
                >
                  Resume
                </button>
                <button
                  type="button"
                  className={SECONDARY}
                  onClick={onRestart}
                >
                  Restart
                </button>
              </>
            )}
          </>
        ) : gameOver ? (
          <>
            {snakeTheme ? (
              <>
                <ArtDecoration
                  file="game-over"
                  label="Game Over"
                />
                <div className="grid w-full max-w-sm grid-cols-2 gap-2 rounded-xl border border-emerald-300/30 bg-slate-950/70 p-3">
                  <div>
                    <p className="text-xs text-emerald-200">
                      FINAL SCORE
                    </p>
                    <p className="text-2xl font-black">
                      <SnakeDigits
                        value={result?.score ?? score}
                      />
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-200">
                      BEST SCORE
                    </p>
                    <p className="text-2xl font-black">
                      <SnakeDigits
                        value={result?.highScore ?? highScore}
                      />
                    </p>
                  </div>
                </div>
                <ArtButton
                  file="restart"
                  label="Play Again"
                  onClick={onRestart}
                />
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold">Game Over</h2>
                <p>
                  Score: {result?.score ?? score} · Best:{" "}
                  {result?.highScore ?? highScore}
                </p>
                <button
                  type="button"
                  className={SECONDARY}
                  onClick={onRestart}
                >
                  Play Again
                </button>
              </>
            )}
            {result?.isNewHighScore && (
              <p className="font-bold text-amber-300">
                NEW HIGH SCORE!
              </p>
            )}
          </>
        ) : null}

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

      {snakeTheme && settingsOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <section className="w-full max-w-sm rounded-2xl border border-emerald-300/40 bg-[#031b24] p-4 shadow-[0_0_35px_#00ff9955]">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xl font-black text-white">
                GAME SETTINGS
              </h3>
              <button
                type="button"
                aria-label="Close settings"
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg p-2 text-white hover:bg-white/10"
              >
                <X />
              </button>
            </div>
            <ArtButton
              file={soundEnabled ? "sound-on" : "sound-off"}
              label={`Sound ${soundEnabled ? "On" : "Off"}`}
              onClick={() => onToggleSound?.()}
              width="min(82vw, 360px)"
            />
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="mt-3 w-full rounded-xl bg-emerald-500 px-4 py-3 font-black text-slate-950"
            >
              Done
            </button>
          </section>
        </div>
      )}

      {snakeTheme && activeInfo && (
        <SnakeInfoDialog
          panelKey={activeInfo}
          onClose={() => setActiveInfo(null)}
        />
      )}
    </div>
  );
}
