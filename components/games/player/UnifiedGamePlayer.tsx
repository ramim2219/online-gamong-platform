
"use client";

import {
  useEffect,
  useCallback,
  useRef,
} from "react";

import { getGameRegistryEntry } from "@/core/game-loader/registry/game-registry";
import type { GameRegistryEntry } from "@/core/game-loader/types/game-loader.types";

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

  const previousFullscreen = useRef(isFullscreen);

  useEffect(() => {
    if (previousFullscreen.current && !isFullscreen) {
      pause();
    }

    previousFullscreen.current = isFullscreen;
  }, [isFullscreen, pause]);

  useEffect(() => {
    if (entry.slug !== "snake" || snapshot.state !== "idle" || !snapshot.soundEnabled) return;
    // Avoid fetching the large menu soundtrack before a user gesture.
    let audio: HTMLAudioElement | null = null;
    const play = () => {
      if (!audio) {
        audio = new Audio("/games/snake/audio/sfx/background.ogg");
        audio.loop = true;
        audio.volume = .35;
      }
      void audio.play().catch(() => {});
    };
    window.addEventListener("pointerdown", play);
    window.addEventListener("keydown", play);
    return () => {
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("keydown", play);
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      }
    };
  }, [entry.slug, snapshot.state, snapshot.soundEnabled]);

  const isRunning =
    snapshot.state === "running" &&
    !snapshot.error;

  // The bus game draws its own score, pause and sound controls.
  const ownControls = entry.slug === "bus-driving-3d";

  const hud = (
    <GameHUD
      snakeTheme={entry.slug === "snake"}
      showStats={!ownControls}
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
    <div className={isFullscreen ? "h-full min-h-0 w-full min-w-0" : "w-full min-w-0 space-y-5"}>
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

          {isFullscreen && !ownControls && (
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
            colorSortTheme={entry.slug === "color-sort-puzzle"}
            busTheme={ownControls}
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

    </div>
  );
}
