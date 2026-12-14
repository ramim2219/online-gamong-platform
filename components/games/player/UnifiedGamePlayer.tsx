
"use client";

import {
  useEffect,
  useCallback,
} from "react";

import {
  getGameRegistryEntry,
  type GameRegistryEntry,
} from "@/core/game-loader";

import { useGameSession } from "@/hooks/useGameSession";

import { useGameFullscreen } from "@/hooks/useGameFullscreen";

import VirtualJoystick from "@/components/games/shared/VirtualJoystick";

import GameFullscreen from "@/components/games/shared/GameFullscreen";

import GameHUD from "./GameHUD";

import GameOverlay from "./GameOverlay";

interface UnifiedGamePlayerProps {
  gameId: string;
  title: string;
  description: string;
}

export default function UnifiedGamePlayer(
  props: UnifiedGamePlayerProps
) {
  const entry = getGameRegistryEntry(
    props.gameId
  );

  if (!entry) {
    return (
      <div
        className={
          "flex min-h-64 items-center " +
          "justify-center rounded-2xl " +
          "border border-border bg-card p-6"
        }
      >
        <p className="text-muted-foreground">
          This game is not available yet.
        </p>
      </div>
    );
  }

  return (
    <RegisteredGamePlayer
      key={entry.id}
      entry={entry}
      title={props.title}
      description={props.description}
    />
  );
}

function RegisteredGamePlayer({
  entry,
  title,
  description,
}: {
  entry: GameRegistryEntry;
  title: string;
  description: string;
}) {
  const session = useGameSession(entry);

  const {
    fullscreenRef,
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
  } = useGameFullscreen();

  const {
    snapshot,
    containerRef,
    remainingTime,
    joystickVersion,
    start,
    pause,
    resume,
    restart,
    retry,
    toggleSound,
    focusGame,
    resetInput,
    sendAnalogInput,
  } = session;

  const prepareMobileFullscreen =
    useCallback(() => {
      const isTouchDevice =
        window.matchMedia(
          "(any-pointer: coarse)"
        ).matches;

      if (
        isTouchDevice &&
        entry.config.autoFullscreenOnMobile &&
        !isFullscreen
      ) {
        void enterFullscreen();
      }
    }, [
      entry.config.autoFullscreenOnMobile,
      isFullscreen,
      enterFullscreen,
    ]);

  const handleStart = () => {
    prepareMobileFullscreen();

    start();
  };

  const handleResume = () => {
    prepareMobileFullscreen();

    resume();
  };

  const handleRestart = () => {
    if (entry.slug === "snake" && snapshot.state !== "game-over" && !window.confirm("Restart this run?")) return;
    prepareMobileFullscreen();

    restart();
  };

  const handleRetry = () => {
    prepareMobileFullscreen();

    retry();
  };

  const handleExitFullscreen =
    useCallback(() => {
      resetInput();

      pause();

      void exitFullscreen();
    }, [
      resetInput,
      pause,
      exitFullscreen,
    ]);

  const handleToggleFullscreen = () => {
    if (isFullscreen) {
      handleExitFullscreen();
      return;
    }

    resetInput();

    void enterFullscreen();

    focusGame();
  };

  useEffect(() => {
    let wasNativeFullscreen =
      document.fullscreenElement ===
      fullscreenRef.current;

    const handleChange = () => {
      const isNativeFullscreen =
        document.fullscreenElement ===
        fullscreenRef.current;

      if (
        wasNativeFullscreen &&
        !isNativeFullscreen
      ) {
        pause();
      }

      wasNativeFullscreen =
        isNativeFullscreen;
    };

    document.addEventListener(
      "fullscreenchange",
      handleChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleChange
      );
    };
  }, [fullscreenRef, pause]);

  useEffect(() => {
    if (entry.slug !== "snake" || snapshot.state !== "idle" || !snapshot.soundEnabled) return;
    const audio = new Audio("/games/snake/audio/sfx/background.ogg");
    audio.loop = true;
    audio.volume = .35;
    const play = () => { void audio.play().catch(() => {}); };
    play();
    window.addEventListener("pointerdown", play);
    return () => {
      window.removeEventListener("pointerdown", play);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, [entry.slug, snapshot.state, snapshot.soundEnabled]);

  const isRunning =
    snapshot.state === "running" &&
    !snapshot.error;

  const hud = (
    <GameHUD
      snakeTheme={entry.slug === "snake"}
      state={snapshot.state}
      score={snapshot.score}
      highScore={snapshot.highScore}
      remainingTime={remainingTime}
      soundEnabled={snapshot.soundEnabled}
      isFullscreen={isFullscreen}
      onPause={pause}
      onResume={handleResume}
      onRestart={handleRestart}
      onToggleSound={toggleSound}
      onToggleFullscreen={
        handleToggleFullscreen
      }
    />
  );

  return (
    <div className="w-full min-w-0 space-y-5">
      {!isFullscreen && hud}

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
          style={
            isFullscreen
              ? undefined
              : {
                  aspectRatio:
                    entry.config.aspectRatio,
                }
          }
        >
          <div
            ref={containerRef}
            tabIndex={0}
            aria-label={`${title} game canvas`}
            onPointerDown={focusGame}
            className={
              "absolute inset-0 h-full w-full " +
              "touch-none select-none " +
              "overflow-hidden outline-none"
            }
          />

          {isFullscreen && (
            <div className="game-fullscreen-hud">
              {hud}
            </div>
          )}

          {isRunning &&
            entry.config.inputMode ===
              "joystick" && (
              <div className="game-joystick-overlay">
                <VirtualJoystick
                  key={
                    `${joystickVersion}-` +
                    `${isFullscreen}`
                  }
                  size={
                    isFullscreen ? 124 : 90
                  }
                  deadZone={0.12}
                  onChange={sendAnalogInput}
                />
              </div>
            )}

          <GameOverlay
            snakeTheme={entry.slug === "snake"}
            title={title}
            description={description}
            state={snapshot.state}
            score={snapshot.score}
            highScore={snapshot.highScore}
            result={snapshot.result}
            error={snapshot.error}
            isFullscreen={isFullscreen}
            onStart={handleStart}
            onResume={handleResume}
            onRestart={handleRestart}
            soundEnabled={snapshot.soundEnabled}
            onToggleSound={toggleSound}
            onRetry={handleRetry}
            onExitFullscreen={
              handleExitFullscreen
            }
          />
        </div>
      </GameFullscreen>

      {!isFullscreen && (
        <section
          className={
            "space-y-3 rounded-2xl " +
            "border border-border bg-card p-4"
          }
        >
          <h3 className="font-semibold">
            How to Play
          </h3>

          <div
            className={
              "space-y-2 text-sm " +
              "text-muted-foreground"
            }
          >
            {entry.config.inputMode ===
              "joystick" && (
              <>
                <p>
                  Desktop: Use WASD or Arrow
                  Keys to move.
                </p>

                <p>
                  Mobile: Use the virtual
                  joystick to move.
                </p>

                <p>
                  Release the joystick to stop
                  movement.
                </p>
              </>
            )}

            {entry.config.inputMode === "swipe" && <p>Use WASD, arrow keys or swipe to steer. Space pauses the snake.</p>}
            <p>
              Press P or Escape to pause while
              the game is focused.
            </p>

            <p>
              Use fullscreen for a better
              gaming experience.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
