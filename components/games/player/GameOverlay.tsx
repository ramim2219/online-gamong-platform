"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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
import BusGameOver from "./BusGameOver";

interface GameOverlayProps {
  snakeTheme?: boolean;
  colorSortTheme?: boolean;
  busTheme?: boolean;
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
        backgroundImage: `url(/games/snake/ui/buttons/${file.replaceAll("-", "_")}-step8.webp)`,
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
        backgroundImage: `url(/games/snake/ui/buttons/${file.replaceAll("-", "_")}-step8.webp)`,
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
      data-button-style={file}
      className="csp-fantasy-menu-button block shrink-0 transition-transform hover:scale-[1.035] active:scale-[0.97] focus-visible:outline focus-visible:outline-4 focus-visible:outline-cyan-300"
      style={{
        width,
        aspectRatio: "2.65 / 1",
        backgroundImage: `url(/games/snake/ui/buttons/${file.replaceAll("-", "_")}-step8.webp)`,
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


type ColorSortInfoKey = "about" | "howToPlay" | "controls";

function ColorSortImageButton({
  file,
  label,
  onClick,
  width = "min(78vw, 330px)",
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
      data-button-style={file}
      className="csp-fantasy-menu-button block shrink-0 transition-transform hover:scale-[1.035] active:scale-[0.97] focus-visible:outline focus-visible:outline-4 focus-visible:outline-violet-400"
      style={{ width, aspectRatio: "4.2 / 1" }}
    >
      <span>{label}</span>
    </button>
  );
}

function ColorSortInfoDialog({
  panel,
  onClose,
}: {
  panel: ColorSortInfoKey;
  onClose: () => void;
}) {
  const content = {
    about: {
      title: "About Color Sort Puzzle",
      text: "Color Sort Puzzle is a relaxing, family-friendly liquid sorting game. Organize the mixed colors into separate glass tubes, plan each move carefully, and enjoy unlimited stages with gradually increasing difficulty.",
    },
    controls: {
      title: "Controls & Rules",
      text: "Tap or click a tube to select its top color group, then tap another tube to pour. You can pour only into an empty tube or onto the same top color, and the destination must have enough free space for the whole group. Use Undo to reverse a move, Hint to reveal a possible move, Pause to take a break, and Restart to begin again.",
    },
    howToPlay: {
      title: "How to Play",
      text: "Sort all liquid colors so every non-empty tube contains one color only.",
    },
  }[panel];

  return (
    <div
      className="absolute inset-0 z-[70] flex items-center justify-center bg-violet-950/20 p-3"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={content.title}
        className="relative flex max-h-full w-full max-w-2xl flex-col items-center overflow-auto rounded-2xl p-2"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close information"
          onClick={onClose}
          className="absolute right-1 top-1 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-violet-900 shadow-md"
        >
          <X size={22} />
        </button>

        {panel === "howToPlay" ? (
          <Image
            src="/games/color-sort-puzzle/images/rules/how-to-play.webp"
            alt="How to play Color Sort Puzzle"
            width={1086}
            height={1448}
            sizes="(max-width: 640px) 94vw, 650px"
            className="block max-h-[88svh] w-auto max-w-full rounded-xl object-contain"
          />
        ) : (
          <div className="w-full rounded-2xl border border-white/60 bg-white/90 p-5 text-left text-violet-950 shadow-xl backdrop-blur-sm sm:p-7">
            <h3 className="text-xl font-black sm:text-2xl">
              {content.title}
            </h3>
            <p className="mt-3 text-sm leading-7 sm:text-base">
              {content.text}
            </p>
            {panel === "controls" && (
              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm leading-6">
                <li>Tap / Click: Select a tube and pour.</li>
                <li>Undo: Restore the previous move.</li>
                <li>Hint: Highlight a valid move.</li>
                <li>Pause / Resume: Pause or continue.</li>
                <li>Restart: Start again from Level 1.</li>
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function ColorSortInfoButtons({
  onSelect,
}: {
  onSelect: (panel: ColorSortInfoKey) => void;
}) {
  return (
    <div className="grid w-full max-w-[330px] grid-cols-2 gap-2">
      <ColorSortImageButton
        file="about"
        label="About"
        onClick={() => onSelect("about")}
        width="100%"
      />
      <ColorSortImageButton
        file="how-to-play"
        label="How to Play"
        onClick={() => onSelect("howToPlay")}
        width="100%"
      />
      <ColorSortImageButton
        file="controls"
        label="Controls"
        onClick={() => onSelect("controls")}
        width="100%"
      />
    </div>
  );
}

export default function GameOverlay({
  snakeTheme,
  colorSortTheme,
  busTheme,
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
  const [activeColorSortInfo, setActiveColorSortInfo] =
    useState<ColorSortInfoKey | null>(null);

  useEffect(() => {
    if (!activeInfo && !activeColorSortInfo) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setActiveInfo(null);
        setActiveColorSortInfo(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeInfo, activeColorSortInfo]);

  // Bus game: Up/Down choose a button on this overlay, Enter presses it.
  const overlayRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!busTheme || (state !== "game-over" && state !== "paused")) return;
    const buttons = () => Array.from(overlayRef.current?.querySelectorAll("button") ?? []);
    buttons()[0]?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      const list = buttons();
      const at = list.indexOf(document.activeElement as HTMLButtonElement);
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        if (event.repeat) return;
        const step = event.key === "ArrowDown" ? 1 : -1;
        list[(Math.max(at, 0) + step + list.length) % list.length]?.focus();
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (!event.repeat) list[Math.max(at, 0)]?.click();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busTheme, state]);

  if (state === "running" && !error) return null;

  const isError = Boolean(error) || state === "error";
  const gameOver = state === "game-over";
  const background = gameOver
    ? "gameover-background.webp"
    : "menu-background.webp";

  if (busTheme && gameOver && !isError) {
    return (
      <BusGameOver
        rootRef={overlayRef}
        score={result?.score ?? score}
        best={result?.highScore ?? highScore}
        isNewBest={result?.isNewHighScore}
        onPlayAgain={onRestart}
        onExitFullscreen={isFullscreen ? onExitFullscreen : undefined}
      />
    );
  }

  return (
    <div
      ref={overlayRef}
      style={
        snakeTheme
          ? {
              backgroundImage: `linear-gradient(#02061788,#020617aa),url(/games/snake/backgrounds/${gameOver ? background : "menu-background-step8.webp"})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : colorSortTheme
            ? {
                backgroundImage: `url(/games/color-sort-puzzle/images/backgrounds/${background === "gameover-background.webp" ? "gameplay-background.webp" : "menu-background.webp"})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundColor: "#28065d",
              }
            : undefined
      }
      className={`absolute inset-0 z-40 flex flex-col items-center justify-center overflow-y-auto p-3 text-center text-white ${
        snakeTheme || colorSortTheme
          ? "bg-transparent backdrop-blur-none"
          : "bg-slate-950/90 backdrop-blur-sm"
      }`}
    >
      <div
        aria-hidden={Boolean(activeInfo || activeColorSortInfo)}
        style={activeInfo || activeColorSortInfo ? { visibility: "hidden" } : undefined}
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
            <h2 className={`text-2xl font-black drop-shadow-lg ${colorSortTheme ? "text-violet-950" : "text-white"}`}>
              {title}
            </h2>
            <p className={`max-w-sm text-sm ${colorSortTheme ? "text-violet-900" : "text-slate-200"}`}>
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
            ) : colorSortTheme ? (
              <>
                <ColorSortImageButton
                  file="play"
                  label="Play"
                  onClick={onStart}
                />
                <ColorSortInfoButtons onSelect={setActiveColorSortInfo} />
                <p className="rounded-full border border-white/80 bg-white/75 px-4 py-1 text-xs font-black tracking-wide text-violet-950 shadow-sm">
                  BEST SCORE: {highScore}
                </p>
                <div className="flex w-full max-w-[330px] items-center justify-center gap-2">
                  <ColorSortImageButton
                    file="sound"
                    label={soundEnabled ? "Mute sound" : "Enable sound"}
                    onClick={() => onToggleSound?.()}
                    width="min(38vw, 155px)"
                  />
                  <ColorSortImageButton
                    file="settings"
                    label="Settings"
                    onClick={() => setSettingsOpen(true)}
                    width="min(38vw, 155px)"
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
            <h2 className={`text-2xl font-black ${colorSortTheme ? "text-violet-950" : "text-white"}`}>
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
            ) : colorSortTheme ? (
              <>
                <ColorSortImageButton
                  file="resume"
                  label="Resume"
                  onClick={onResume}
                />
                <ColorSortImageButton
                  file="restart"
                  label="Restart"
                  onClick={onRestart}
                />
                <ColorSortImageButton
                  file="home"
                  label="Back to game menu"
                  onClick={onExitFullscreen}
                />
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
            ) : colorSortTheme ? (
              <>
                <h2 className="text-3xl font-black text-violet-950 drop-shadow-sm">
                  PUZZLE COMPLETE
                </h2>
                <p className="rounded-xl bg-white/75 px-4 py-2 font-bold text-violet-950">
                  Score: {result?.score ?? score} · Best: {result?.highScore ?? highScore}
                </p>
                <ColorSortImageButton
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

      {(snakeTheme || colorSortTheme) && settingsOpen && (
        <div className={`absolute inset-0 z-50 flex items-center justify-center p-4 ${colorSortTheme ? "bg-violet-950/20" : "bg-slate-950/80"}`}>
          <section className={`w-full max-w-sm rounded-2xl p-4 ${colorSortTheme ? "border border-white/70 bg-white/90 text-violet-950 shadow-xl" : "border border-emerald-300/40 bg-[#031b24] shadow-[0_0_35px_#00ff9955]"}`}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className={`text-xl font-black ${colorSortTheme ? "text-violet-950" : "text-white"}`}>
                GAME SETTINGS
              </h3>
              <button
                type="button"
                aria-label="Close settings"
                onClick={() => setSettingsOpen(false)}
                className={`rounded-lg p-2 ${colorSortTheme ? "text-violet-950 hover:bg-violet-100" : "text-white hover:bg-white/10"}`}
              >
                <X />
              </button>
            </div>
            {colorSortTheme ? (
              <ColorSortImageButton
                file="sound"
                label={`Sound ${soundEnabled ? "On" : "Off"}`}
                onClick={() => onToggleSound?.()}
                width="min(78vw, 320px)"
              />
            ) : (
              <ArtButton
                file={soundEnabled ? "sound-on" : "sound-off"}
                label={`Sound ${soundEnabled ? "On" : "Off"}`}
                onClick={() => onToggleSound?.()}
                width="min(82vw, 360px)"
              />
            )}
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className={`mt-3 w-full rounded-xl px-4 py-3 font-black ${colorSortTheme ? "bg-violet-500 text-white" : "bg-emerald-500 text-slate-950"}`}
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
      {colorSortTheme && activeColorSortInfo && (
        <ColorSortInfoDialog
          panel={activeColorSortInfo}
          onClose={() => setActiveColorSortInfo(null)}
        />
      )}
    </div>
  );
}
