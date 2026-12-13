
"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";

import VirtualJoystick from
  "@/components/games/shared/VirtualJoystick";

import GameFullscreen from
  "@/components/games/shared/GameFullscreen";

import {
  useGameFullscreen,
} from "@/hooks/useGameFullscreen";

import {
  ANALOG_INPUT_EVENT,
  type AnalogInput,
} from "@/types/game-input";

import {
  GameSDK,
  type GameState,
  type GameResult,
} from "@/core/game-sdk";

import {
  createPhaserDemoGame,
} from "@/games/2d/phaser-demo";

import {
  DEMO_CONFIG,
} from "@/games/2d/phaser-demo/demo.constants";

import PhaserGameHUD from "./PhaserGameHUD";

import PhaserGameControls from "./PhaserGameControls";

export default function PhaserGameHost() {
  // =====================================
  // FULLSCREEN
  // =====================================

  const {
    fullscreenRef,
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
  } = useGameFullscreen();

  // =====================================
  // REFERENCES
  // =====================================

  const containerRef =
    useRef<HTMLDivElement>(null);

  const sdkRef =
    useRef<GameSDK | null>(null);

  // =====================================
  // GAME STATE
  // =====================================

  const [state, setState] =
    useState<GameState>("idle");

  const [score, setScore] =
    useState(0);

  const [highScore, setHighScore] =
    useState(0);

  const [soundEnabled, setSoundEnabled] =
    useState(true);

  const [result, setResult] =
    useState<GameResult | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [attempt, setAttempt] =
    useState(0);

  const [joystickVersion, setJoystickVersion] =
    useState(0);

  // =====================================
  // INITIALIZE GAME SDK
  // =====================================

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    let active = true;

    const sdk = new GameSDK({
      gameId: DEMO_CONFIG.gameId,

      container,

      autoPauseOnBlur: true,
    });

    sdkRef.current = sdk;

    const game = createPhaserDemoGame();

    setState("idle");

    setScore(0);

    setResult(null);

    setError(null);

    setHighScore(sdk.score.highScore);

    setSoundEnabled(
      sdk.settings.current.soundEnabled
    );

    const subscriptions = [
      sdk.events.on(
        "state-change",
        ({ current }) => {
          if (active) {
            setState(current);
          }
        }
      ),

      sdk.events.on(
        "score-change",
        ({ current, highScore }) => {
          if (active) {
            setScore(current);

            setHighScore(highScore);
          }
        }
      ),

      sdk.events.on(
        "settings-change",
        (settings) => {
          if (active) {
            setSoundEnabled(
              settings.soundEnabled
            );
          }
        }
      ),

      sdk.events.on(
        "game-over",
        (gameResult) => {
          if (active) {
            setResult(gameResult);
          }
        }
      ),

      sdk.events.on("restart", () => {
        if (active) {
          setResult(null);

          setJoystickVersion(
            (value) => value + 1
          );
        }
      }),

      sdk.events.on("error", (sdkError) => {
        if (active) {
          setError(sdkError.message);
        }
      }),
    ];

    void sdk.initialize(game).catch(
      (initializationError: unknown) => {
        if (!active) {
          return;
        }

        setError(
          initializationError instanceof Error
            ? initializationError.message
            : "Unable to initialize game."
        );
      }
    );

    return () => {
      active = false;

      subscriptions.forEach(
        (unsubscribe) => unsubscribe()
      );

      sdk.destroy();

      if (sdkRef.current === sdk) {
        sdkRef.current = null;
      }
    };
  }, [attempt]);

  // =====================================
  // GAME FOCUS
  // =====================================

  function focusGame() {
    containerRef.current?.focus({
      preventScroll: true,
    });
  }

  // =====================================
  // JOYSTICK INPUT
  // =====================================

  const handleJoystickChange = useCallback(
    (input: AnalogInput) => {
      const canvas =
        containerRef.current?.querySelector(
          "canvas"
        );

      canvas?.dispatchEvent(
        new CustomEvent(
          ANALOG_INPUT_EVENT,
          {
            detail: input,
          }
        )
      );
    },
    []
  );

  const resetJoystick = useCallback(() => {
    handleJoystickChange({
      x: 0,
      y: 0,
    });
  }, [handleJoystickChange]);

  // =====================================
  // START GAME
  // =====================================

  function handleStartGame() {
    const sdk = sdkRef.current;

    if (!sdk || !sdk.state.is("ready")) {
      return;
    }

    const isTouchDevice =
      window.matchMedia(
        "(any-pointer: coarse)"
      ).matches;

    if (isTouchDevice && !isFullscreen) {
      void enterFullscreen();
    }

    resetJoystick();

    sdk.start();

    focusGame();
  }

  // =====================================
  // PAUSE GAME
  // =====================================

  function handlePauseGame() {
    resetJoystick();

    sdkRef.current?.pause();

    focusGame();
  }

  // =====================================
  // RESUME GAME
  // =====================================

  function handleResumeGame() {
    const sdk = sdkRef.current;

    if (!sdk || !sdk.state.is("paused")) {
      return;
    }

    const isTouchDevice =
      window.matchMedia(
        "(any-pointer: coarse)"
      ).matches;

    if (isTouchDevice && !isFullscreen) {
      void enterFullscreen();
    }

    resetJoystick();

    sdk.resume();

    focusGame();
  }

  // =====================================
  // RESTART GAME
  // =====================================

  function handleRestartGame() {
    const sdk = sdkRef.current;

    if (!sdk) {
      return;
    }

    if (
      !sdk.state.is("running") &&
      !sdk.state.is("paused") &&
      !sdk.state.is("game-over")
    ) {
      return;
    }

    const isTouchDevice =
      window.matchMedia(
        "(any-pointer: coarse)"
      ).matches;

    if (isTouchDevice && !isFullscreen) {
      void enterFullscreen();
    }

    resetJoystick();

    sdk.restart();

    focusGame();
  }

  // =====================================
  // SOUND CONTROL
  // =====================================

  function handleToggleSound() {
    const sdk = sdkRef.current;

    if (sdk) {
      sdk.settings.update({
        soundEnabled:
          !sdk.settings.current.soundEnabled,
      });
    }

    focusGame();
  }

  // =====================================
  // FULLSCREEN CONTROL
  // =====================================

  function handleEnterFullscreen() {
    resetJoystick();

    setJoystickVersion(
      (value) => value + 1
    );

    void enterFullscreen();

    focusGame();
  }

  function handleExitFullscreen() {
    resetJoystick();

    if (sdkRef.current?.state.is("running")) {
      sdkRef.current.pause();
    }

    void exitFullscreen();
  }

  // Handle native browser fullscreen exit.

  useEffect(() => {
    let wasNativeFullscreen =
      document.fullscreenElement ===
      fullscreenRef.current;

    const handleFullscreenChange = () => {
      const isNativeFullscreen =
        document.fullscreenElement ===
        fullscreenRef.current;

      if (
        wasNativeFullscreen &&
        !isNativeFullscreen
      ) {
        resetJoystick();

        if (
          sdkRef.current?.state.is("running")
        ) {
          sdkRef.current.pause();
        }
      }

      wasNativeFullscreen =
        isNativeFullscreen;
    };

    document.addEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, [fullscreenRef, resetJoystick]);

  // =====================================
  // DERIVED STATE
  // =====================================

  const isLoading =
    state === "idle" ||
    state === "initializing";

  const isRunning =
    state === "running";

  const isPaused =
    state === "paused";

  const controlButtonClass = `
    pointer-events-auto
    flex h-11 w-11
    shrink-0
    items-center justify-center
    rounded-xl
    border border-white/15
    bg-slate-900/80
    text-white
    backdrop-blur-sm
    transition-colors
    hover:bg-slate-700
    disabled:opacity-40
  `;

  // =====================================
  // GAME UI
  // =====================================

  return (
    <div className="w-full min-w-0 space-y-5">

      {/* Normal Mode HUD */}

      {!isFullscreen && (
        <PhaserGameHUD
          state={state}
          score={score}
          highScore={highScore}
        />
      )}

      {/* Fullscreen Wrapper */}

      <GameFullscreen
        fullscreenRef={fullscreenRef}
        isFullscreen={isFullscreen}
      >
        <div
          className={
            isFullscreen
              ? "game-fullscreen-stage"
              : "game-viewport"
          }
        >

          {/* =================================
              PHASER CANVAS CONTAINER
          ================================= */}

          <div
            ref={containerRef}
            tabIndex={0}
            aria-label="Coin Collector game canvas"
            onPointerDown={focusGame}
            className="
              game-interactive
              absolute inset-0
              h-full w-full
              touch-none
              select-none
              overflow-hidden
              outline-none
              focus-visible:ring-2
              focus-visible:ring-inset
              focus-visible:ring-primary
            "
          />

          {/* =================================
              FULLSCREEN HUD
          ================================= */}

          <div className="game-fullscreen-hud">
            <div className="flex items-start justify-between gap-2">

              {isFullscreen && (
                <div className="flex min-w-0 flex-wrap gap-2">

                  {/* Current Score */}

                  <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 backdrop-blur-sm">
                    <p className="text-[10px] font-medium text-slate-400">
                      SCORE
                    </p>

                    <p className="text-lg font-bold text-white">
                      {score}
                    </p>
                  </div>

                  {/* High Score */}

                  <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 backdrop-blur-sm">
                    <p className="text-[10px] font-medium text-slate-400">
                      BEST
                    </p>

                    <p className="text-lg font-bold text-amber-400">
                      {highScore}
                    </p>
                  </div>

                </div>
              )}

              {/* Top Right Buttons */}

              <div className="ml-auto flex shrink-0 items-center gap-1.5">

                {isFullscreen && (
                  <>
                    {/* Sound Button */}

                    <button
                      type="button"
                      aria-label={
                        soundEnabled
                          ? "Mute sound"
                          : "Enable sound"
                      }
                      aria-pressed={soundEnabled}
                      onClick={handleToggleSound}
                      className={controlButtonClass}
                    >
                      {soundEnabled ? (
                        <Volume2 size={19} />
                      ) : (
                        <VolumeX size={19} />
                      )}
                    </button>

                    {/* Pause / Resume Button */}

                    <button
                      type="button"
                      aria-label={
                        isPaused
                          ? "Resume game"
                          : "Pause game"
                      }
                      disabled={
                        !isRunning && !isPaused
                      }
                      onClick={() => {
                        if (isPaused) {
                          handleResumeGame();
                        } else {
                          handlePauseGame();
                        }
                      }}
                      className={controlButtonClass}
                    >
                      {isPaused ? (
                        <Play size={19} />
                      ) : (
                        <Pause size={19} />
                      )}
                    </button>
                  </>
                )}

                {/* Fullscreen Toggle */}

                <button
                  type="button"
                  aria-label={
                    isFullscreen
                      ? "Exit fullscreen"
                      : "Enter fullscreen"
                  }
                  onClick={
                    isFullscreen
                      ? handleExitFullscreen
                      : handleEnterFullscreen
                  }
                  className={controlButtonClass}
                >
                  {isFullscreen ? (
                    <Minimize size={19} />
                  ) : (
                    <Maximize size={19} />
                  )}
                </button>

              </div>
            </div>
          </div>

          {/* =================================
              VIRTUAL JOYSTICK
          ================================= */}

          {isRunning && !error && (
            <div className="game-joystick-overlay">
              <VirtualJoystick
                key={`${joystickVersion}-${isFullscreen}`}
                size={isFullscreen ? 124 : 90}
                deadZone={0.12}
                disabled={!isRunning}
                onChange={handleJoystickChange}
              />
            </div>
          )}

          {/* =================================
              LOADING OVERLAY
          ================================= */}

          {isLoading && !error && (
            <div
              role="status"
              className="absolute inset-0 z-40 flex items-center justify-center bg-background/95"
            >
              <div className="space-y-3 text-center">

                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />

                <p className="text-sm text-muted">
                  Loading Phaser Engine...
                </p>

                {isFullscreen && (
                  <button
                    type="button"
                    onClick={handleExitFullscreen}
                    className="touch-target rounded-xl border border-border bg-card px-5 py-2 text-sm"
                  >
                    Exit Fullscreen
                  </button>
                )}

              </div>
            </div>
          )}

          {/* =================================
              START OVERLAY
          ================================= */}

          {state === "ready" && !error && (
            <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-background/85 p-4 text-center">

              <h2 className="text-xl font-bold sm:text-3xl">
                Coin Collector
              </h2>

              <p className="text-xs text-muted sm:text-sm">
                Collect coins in {DEMO_CONFIG.duration} seconds!
              </p>

              <button
                type="button"
                onClick={handleStartGame}
                className="touch-target flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-hover"
              >
                <Play size={19} />

                Play Now
              </button>

              {isFullscreen && (
                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  className="touch-target rounded-xl border border-border bg-card px-5 py-2 text-sm"
                >
                  Exit Fullscreen
                </button>
              )}

            </div>
          )}

          {/* =================================
              PAUSE OVERLAY
          ================================= */}

          {isPaused && !error && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-background/85 p-3 backdrop-blur-sm">

              <div className="flex w-full max-w-xs flex-col items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/95 p-4 text-center">

                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/15 text-violet-400">
                  <Pause size={25} />
                </div>

                <h2 className="text-xl font-bold sm:text-2xl">
                  Game Paused
                </h2>

                <button
                  type="button"
                  onClick={handleResumeGame}
                  className="touch-target flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2 font-semibold text-white"
                >
                  <Play size={18} />

                  Resume Game
                </button>

                <button
                  type="button"
                  onClick={handleRestartGame}
                  className="touch-target flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 py-2 text-sm font-semibold"
                >
                  <RotateCcw size={17} />

                  Restart Game
                </button>

                {isFullscreen && (
                  <button
                    type="button"
                    onClick={handleExitFullscreen}
                    className="touch-target w-full rounded-xl bg-slate-800 px-5 py-2 text-sm"
                  >
                    Exit Fullscreen
                  </button>
                )}

              </div>
            </div>
          )}

          {/* =================================
              GAME OVER OVERLAY
          ================================= */}

          {state === "game-over" && !error && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-background/90 p-3 backdrop-blur-sm">

              <div className="flex w-full max-w-xs flex-col items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/95 p-4 text-center">

                <h2 className="text-xl font-bold sm:text-3xl">
                  Game Over
                </h2>

                <p className="text-xs text-muted">
                  Your Score
                </p>

                <p className="text-3xl font-bold text-success">
                  {result?.score ?? score}
                </p>

                <p className="text-sm font-semibold text-warning">
                  Best Score: {highScore}
                </p>

                {result?.isNewHighScore && (
                  <p className="text-xs font-semibold text-warning">
                    New High Score!
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleRestartGame}
                  className="touch-target mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2 font-semibold text-white"
                >
                  <RotateCcw size={18} />

                  Play Again
                </button>

                {isFullscreen && (
                  <button
                    type="button"
                    onClick={handleExitFullscreen}
                    className="touch-target w-full rounded-xl bg-slate-800 px-5 py-2 text-sm"
                  >
                    Exit Fullscreen
                  </button>
                )}

              </div>
            </div>
          )}

          {/* =================================
              ERROR OVERLAY
          ================================= */}

          {error && (
            <div
              role="alert"
              className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-background p-4 text-center"
            >
              <h2 className="font-bold text-danger">
                Game Error
              </h2>

              <p className="max-w-sm break-words text-sm text-muted">
                {error}
              </p>

              <button
                type="button"
                onClick={() => {
                  resetJoystick();

                  setAttempt(
                    (value) => value + 1
                  );
                }}
                className="touch-target rounded-xl bg-primary px-5 py-2 font-semibold text-white"
              >
                Try Again
              </button>

              {isFullscreen && (
                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  className="touch-target rounded-xl border border-border bg-card px-5 py-2 text-sm"
                >
                  Exit Fullscreen
                </button>
              )}

            </div>
          )}

        </div>
      </GameFullscreen>

      {/* =================================
          NORMAL MODE GAME CONTROLS
      ================================= */}

      {!isFullscreen && (
        <>
          <PhaserGameControls
            state={state}
            soundEnabled={soundEnabled}
            onStart={handleStartGame}
            onPause={handlePauseGame}
            onResume={handleResumeGame}
            onRestart={handleRestartGame}
            onToggleSound={handleToggleSound}
          />

          {/* Mobile Instructions */}

          <div className="rounded-xl border border-border bg-surface px-4 py-3 text-center">
            <p className="text-sm text-muted">
              <span className="font-semibold text-violet-400">
                Mobile:
              </span>{" "}
              Use the virtual joystick to move.
              Landscape mode is recommended.
            </p>
          </div>

          {/* How to Play */}

          <div className="rounded-xl border border-border bg-surface p-4">

            <h3 className="font-semibold">
              How to Play
            </h3>

            <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">

              <p>
                <span className="font-semibold text-white">
                  Desktop:
                </span>{" "}
                Use WASD or Arrow Keys
                to move the player.
              </p>

              <p>
                <span className="font-semibold text-white">
                  Mobile:
                </span>{" "}
                Use the circular virtual joystick
                to move in any direction.
              </p>

              <p>
                Release the joystick to stop
                the player.
              </p>

              <p>
                Move the joystick farther from
                its center to increase speed.
              </p>

              <p>
                Collect yellow coins before the
                {DEMO_CONFIG.duration}-second timer ends.
              </p>

              <p>
                Press P or Escape to pause
                or resume the game while the
                game canvas is focused.
              </p>

              <p>
                Use the fullscreen button for
                an immersive gaming experience.
              </p>

            </div>
          </div>
        </>
      )}

    </div>
  );
}
