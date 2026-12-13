
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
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

import PhaserGameHUD from
  "@/components/games/phaser/PhaserGameHUD";

import PhaserGameControls from
  "@/components/games/phaser/PhaserGameControls";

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
  createRollingBallGame,
  ROLLING_BALL_CONFIG as CONFIG,
} from "@/games/rolling-ball-3d";

const GAME_ID = "rolling-ball-3d";

const CONTROL_BUTTON = `
  pointer-events-auto
  flex h-11 w-11 shrink-0
  items-center justify-center
  rounded-xl border border-white/15
  bg-slate-900/80 text-white
  backdrop-blur-sm transition-colors
  hover:bg-slate-700
  disabled:opacity-40
`;

const PRIMARY_BUTTON = `
  touch-target flex items-center
  justify-center gap-2 rounded-xl
  bg-primary px-6 py-3
  font-semibold text-white
  hover:bg-primary-hover
`;

const SECONDARY_BUTTON = `
  touch-target rounded-xl
  border border-border bg-card
  px-5 py-2 text-sm font-semibold
`;

export default function ThreeGameHost() {
  // ==========================================
  // FULLSCREEN
  // ==========================================

  const {
    fullscreenRef,
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
  } = useGameFullscreen();

  // ==========================================
  // REFERENCES
  // ==========================================

  const containerRef =
    useRef<HTMLDivElement>(null);

  const sdkRef =
    useRef<GameSDK | null>(null);

  // ==========================================
  // GAME STATE
  // ==========================================

  const [state, setState] =
    useState<GameState>("idle");

  const [score, setScore] =
    useState(0);

  const [highScore, setHighScore] =
    useState(0);

  const [remainingTime, setRemainingTime] =
    useState<number>(CONFIG.duration);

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

  // ==========================================
  // INITIALIZE COMMON GAME SDK
  // ==========================================

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    let active = true;

    const sdk = new GameSDK({
      gameId: GAME_ID,
      container,
      autoPauseOnBlur: true,
    });

    sdkRef.current = sdk;

    const game = createRollingBallGame();

    setState("idle");
    setScore(0);
    setResult(null);
    setError(null);
    setRemainingTime(CONFIG.duration);

    setHighScore(sdk.score.highScore);

    setSoundEnabled(
      sdk.settings.current.soundEnabled
    );

    function updateTimer() {
      if (!active) return;

      const remaining = Math.max(
        0,
        Math.ceil(
          CONFIG.duration -
            sdk.duration / 1000
        )
      );

      setRemainingTime(remaining);
    }

    const subscriptions = [
      sdk.events.on(
        "state-change",
        ({ current }) => {
          if (!active) return;

          setState(current);
          updateTimer();
        }
      ),

      sdk.events.on(
        "score-change",
        ({ current, highScore }) => {
          if (!active) return;

          setScore(current);
          setHighScore(highScore);
        }
      ),

      sdk.events.on(
        "settings-change",
        (settings) => {
          if (!active) return;

          setSoundEnabled(
            settings.soundEnabled
          );
        }
      ),

      sdk.events.on(
        "start",
        () => {
          if (!active) return;

          setRemainingTime(CONFIG.duration);
          setResult(null);
        }
      ),

      sdk.events.on(
        "game-over",
        (gameResult) => {
          if (!active) return;

          setResult(gameResult);
          updateTimer();
        }
      ),

      sdk.events.on(
        "restart",
        () => {
          if (!active) return;

          setResult(null);
          setRemainingTime(CONFIG.duration);

          setJoystickVersion(
            (value) => value + 1
          );
        }
      ),

      sdk.events.on(
        "error",
        (sdkError) => {
          if (!active) return;

          setError(sdkError.message);
        }
      ),
    ];

    // UI timer only. The SDK owns the actual
    // elapsed playing time.

    const timerId = window.setInterval(() => {
      if (sdk.state.is("running")) {
        updateTimer();
      }
    }, 200);

    // A fresh SDK and adapter are created for
    // each effect execution.

    void sdk.initialize(game).catch(
      (cause: unknown) => {
        if (!active) return;

        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to initialize 3D game."
        );
      }
    );

    return () => {
      active = false;

      window.clearInterval(timerId);

      subscriptions.forEach(
        (unsubscribe) => unsubscribe()
      );

      sdk.destroy();

      if (sdkRef.current === sdk) {
        sdkRef.current = null;
      }
    };
  }, [attempt]);

  // ==========================================
  // GAME FOCUS
  // ==========================================

  const focusGame = useCallback(() => {
    containerRef.current?.focus({
      preventScroll: true,
    });
  }, []);

  // ==========================================
  // SHARED JOYSTICK
  // ==========================================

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

  // ==========================================
  // MOBILE FULLSCREEN
  // ==========================================

  function prepareMobileFullscreen() {
    const isTouchDevice =
      window.matchMedia(
        "(any-pointer: coarse)"
      ).matches;

    if (isTouchDevice && !isFullscreen) {
      void enterFullscreen();
    }
  }

  // ==========================================
  // START
  // ==========================================

  function handleStartGame() {
    const sdk = sdkRef.current;

    if (
      !sdk ||
      !sdk.state.is("ready") ||
      error
    ) {
      return;
    }

    prepareMobileFullscreen();

    resetJoystick();

    sdk.start();

    focusGame();
  }

  // ==========================================
  // PAUSE
  // ==========================================

  function handlePauseGame() {
    resetJoystick();

    sdkRef.current?.pause();

    focusGame();
  }

  // ==========================================
  // RESUME
  // ==========================================

  function handleResumeGame() {
    const sdk = sdkRef.current;

    if (
      !sdk ||
      !sdk.state.is("paused") ||
      error
    ) {
      return;
    }

    prepareMobileFullscreen();

    resetJoystick();

    sdk.resume();

    focusGame();
  }

  // ==========================================
  // RESTART
  // ==========================================

  function handleRestartGame() {
    const sdk = sdkRef.current;

    if (!sdk || error) return;

    const canRestart =
      sdk.state.is("running") ||
      sdk.state.is("paused") ||
      sdk.state.is("game-over");

    if (!canRestart) return;

    prepareMobileFullscreen();

    resetJoystick();

    sdk.restart();

    focusGame();
  }

  // ==========================================
  // SOUND
  // ==========================================

  function handleToggleSound() {
    const sdk = sdkRef.current;

    if (!sdk) return;

    sdk.settings.update({
      soundEnabled:
        !sdk.settings.current.soundEnabled,
    });

    focusGame();
  }

  // ==========================================
  // FULLSCREEN CONTROLS
  // ==========================================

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

  useEffect(() => {
    let wasNativeFullscreen =
      document.fullscreenElement ===
      fullscreenRef.current;

    function handleFullscreenChange() {
      const isNativeFullscreen =
        document.fullscreenElement ===
        fullscreenRef.current;

      resetJoystick();

      if (
        wasNativeFullscreen &&
        !isNativeFullscreen
      ) {
        sdkRef.current?.pause();
      }

      wasNativeFullscreen =
        isNativeFullscreen;
    }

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

  // ==========================================
  // DERIVED STATE
  // ==========================================

  const isLoading =
    state === "idle" ||
    state === "initializing";

  const isRunning =
    state === "running";

  const isPaused =
    state === "paused";

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="w-full min-w-0 space-y-5">

      {/* NORMAL MODE HUD */}

      {!isFullscreen && (
        <PhaserGameHUD
          state={state}
          score={score}
          highScore={highScore}
        />
      )}

      {/* SHARED FULLSCREEN WRAPPER */}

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

          {/* THREE.JS CANVAS */}

          <div
            ref={containerRef}
            tabIndex={0}
            aria-label="Rolling Ball 3D game canvas"
            onPointerDown={focusGame}
            className="
              game-interactive
              absolute inset-0
              h-full w-full
              touch-none select-none
              overflow-hidden outline-none
              focus-visible:ring-2
              focus-visible:ring-inset
              focus-visible:ring-primary
            "
          />

          {/* GAME HUD */}

          <div className="game-fullscreen-hud">
            <div className="flex items-start justify-between gap-2">

              <div className="flex min-w-0 flex-wrap gap-2">

                {isFullscreen && (
                  <>
                    <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5">
                      <p className="text-[10px] text-slate-400">
                        SCORE
                      </p>

                      <p className="font-bold text-white">
                        {score}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5">
                      <p className="text-[10px] text-slate-400">
                        BEST
                      </p>

                      <p className="font-bold text-amber-400">
                        {highScore}
                      </p>
                    </div>
                  </>
                )}

                {/* GAME TIMER */}

                <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5">
                  <p className="text-[10px] text-slate-400">
                    TIME
                  </p>

                  <p
                    className={
                      remainingTime <= 10
                        ? "font-bold tabular-nums text-red-400"
                        : "font-bold tabular-nums text-white"
                    }
                  >
                    {remainingTime}s
                  </p>
                </div>
              </div>

              {/* TOP CONTROLS */}

              <div className="ml-auto flex shrink-0 items-center gap-1.5">

                {isFullscreen && (
                  <>
                    <button
                      type="button"
                      aria-label={
                        soundEnabled
                          ? "Mute sound"
                          : "Enable sound"
                      }
                      aria-pressed={soundEnabled}
                      onClick={handleToggleSound}
                      className={CONTROL_BUTTON}
                    >
                      {soundEnabled ? (
                        <Volume2 size={19} />
                      ) : (
                        <VolumeX size={19} />
                      )}
                    </button>

                    <button
                      type="button"
                      aria-label={
                        isPaused
                          ? "Resume game"
                          : "Pause game"
                      }
                      disabled={
                        (!isRunning && !isPaused) ||
                        Boolean(error)
                      }
                      onClick={
                        isPaused
                          ? handleResumeGame
                          : handlePauseGame
                      }
                      className={CONTROL_BUTTON}
                    >
                      {isPaused ? (
                        <Play size={19} />
                      ) : (
                        <Pause size={19} />
                      )}
                    </button>
                  </>
                )}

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
                  className={CONTROL_BUTTON}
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

          {/* SHARED VIRTUAL JOYSTICK */}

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

          {/* LOADING OVERLAY */}

          {isLoading && !error && (
            <div
              role="status"
              className="
                absolute inset-0 z-40
                flex flex-col items-center
                justify-center gap-3
                bg-background/95 p-4
              "
            >
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />

              <p className="text-sm text-muted">
                Loading Three.js Engine...
              </p>

              {isFullscreen && (
                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  className={SECONDARY_BUTTON}
                >
                  Exit Fullscreen
                </button>
              )}
            </div>
          )}

          {/* READY OVERLAY */}

          {state === "ready" && !error && (
            <div className="
              absolute inset-0 z-40
              flex flex-col items-center
              justify-center gap-3
              bg-background/85 p-4 text-center
            ">
              <h2 className="text-xl font-bold sm:text-3xl">
                Rolling Ball 3D
              </h2>

              <p className="max-w-sm text-xs text-muted sm:text-sm">
                Collect all coins within
                {" "}{CONFIG.duration} seconds.
                Stay on the platform!
              </p>

              <button
                type="button"
                onClick={handleStartGame}
                className={PRIMARY_BUTTON}
              >
                <Play size={19} />
                Play Now
              </button>

              {isFullscreen && (
                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  className={SECONDARY_BUTTON}
                >
                  Exit Fullscreen
                </button>
              )}
            </div>
          )}

          {/* PAUSE OVERLAY */}

          {isPaused && !error && (
            <div className="
              absolute inset-0 z-40
              flex items-center justify-center
              bg-background/85 p-3
              backdrop-blur-sm
            ">
              <div className="
                flex w-full max-w-xs
                flex-col items-center gap-3
                rounded-2xl border border-white/10
                bg-slate-900/95 p-4 text-center
              ">
                <div className="
                  flex h-12 w-12 items-center
                  justify-center rounded-full
                  bg-violet-500/15 text-violet-400
                ">
                  <Pause size={25} />
                </div>

                <h2 className="text-xl font-bold">
                  Game Paused
                </h2>

                <button
                  type="button"
                  onClick={handleResumeGame}
                  className={`${PRIMARY_BUTTON} w-full`}
                >
                  <Play size={18} />
                  Resume Game
                </button>

                <button
                  type="button"
                  onClick={handleRestartGame}
                  className={`${SECONDARY_BUTTON} flex w-full items-center justify-center gap-2`}
                >
                  <RotateCcw size={17} />
                  Restart Game
                </button>

                {isFullscreen && (
                  <button
                    type="button"
                    onClick={handleExitFullscreen}
                    className={`${SECONDARY_BUTTON} w-full`}
                  >
                    Exit Fullscreen
                  </button>
                )}
              </div>
            </div>
          )}

          {/* GAME OVER OVERLAY */}

          {state === "game-over" && !error && (
            <div className="
              absolute inset-0 z-40
              flex items-center justify-center
              bg-background/90 p-3
              backdrop-blur-sm
            ">
              <div className="
                flex w-full max-w-xs
                flex-col items-center gap-2
                rounded-2xl border border-white/10
                bg-slate-900/95 p-4 text-center
              ">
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
                  className={`${PRIMARY_BUTTON} mt-1 w-full`}
                >
                  <RotateCcw size={18} />
                  Play Again
                </button>

                {isFullscreen && (
                  <button
                    type="button"
                    onClick={handleExitFullscreen}
                    className={`${SECONDARY_BUTTON} w-full`}
                  >
                    Exit Fullscreen
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ERROR OVERLAY */}

          {error && (
            <div
              role="alert"
              className="
                absolute inset-0 z-50
                flex flex-col items-center
                justify-center gap-3
                bg-background p-4 text-center
              "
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
                className={PRIMARY_BUTTON}
              >
                Try Again
              </button>

              {isFullscreen && (
                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  className={SECONDARY_BUTTON}
                >
                  Exit Fullscreen
                </button>
              )}
            </div>
          )}
        </div>
      </GameFullscreen>

      {/* NORMAL MODE CONTROLS */}

      {!isFullscreen && (
        <>
          {!error && (
            <PhaserGameControls
              state={state}
              soundEnabled={soundEnabled}
              onStart={handleStartGame}
              onPause={handlePauseGame}
              onResume={handleResumeGame}
              onRestart={handleRestartGame}
              onToggleSound={handleToggleSound}
            />
          )}

          {/* GAME INSTRUCTIONS */}

          <div className="rounded-xl border border-border bg-surface p-4">

            <h3 className="font-semibold">
              How to Play
            </h3>

            <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">

              <p>
                <strong className="text-foreground">
                  Desktop:
                </strong>{" "}
                Use WASD or Arrow Keys
                to move the ball.
              </p>

              <p>
                <strong className="text-foreground">
                  Mobile:
                </strong>{" "}
                Use the virtual joystick
                to move in any direction.
              </p>

              <p>
                Release the joystick to stop
                moving the ball.
              </p>

              <p>
                Collect all yellow coins within
                {" "}{CONFIG.duration} seconds.
              </p>

              <p>
                Each coin gives
                {" "}{CONFIG.coinScore} points.
              </p>

              <p>
                Stay inside the platform.
                Moving outside ends the game.
              </p>

              <p>
                Press P or Escape to pause
                or resume while the game
                canvas is focused.
              </p>

              <p>
                Landscape mode is recommended
                for mobile devices.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
