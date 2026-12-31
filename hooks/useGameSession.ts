
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import type {
  GameSDK,
  GameState,
  GameResult,
} from "@/core/game-sdk";

import type { GameRegistryEntry } from "@/core/game-loader";

import type { AnalogInput } from "@/types/game-input";

import {
  ANALOG_INPUT_EVENT,
} from "@/types/game-input";

import {
  recordRecentlyPlayed,
  getGameHighScore,
} from "@/core/storage";

interface SessionSnapshot {
  state: GameState;
  score: number;
  highScore: number;
  elapsedSeconds: number;
  soundEnabled: boolean;
  result: GameResult | null;
  error: string | null;
}

const subscribeStorage = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};
const serverHighScore = () => 0;

const INITIAL_SNAPSHOT: SessionSnapshot = {
  state: "idle",
  score: 0,
  highScore: 0,
  elapsedSeconds: 0,
  soundEnabled: true,
  result: null,
  error: null,
};

export function useGameSession(
  entry: GameRegistryEntry
) {
  const savedHighScore = useSyncExternalStore(
    subscribeStorage,
    () => getGameHighScore(entry.slug),
    serverHighScore
  );

  const containerRef =
    useRef<HTMLDivElement>(null);

  const sdkRef = useRef<GameSDK | null>(null);
  const menuSound = useRef<boolean | null>(null);
  const menuMusic = useRef<boolean | null>(null);

  // The bus game has its own start menu, so it loads without "Play Now".
  const autoStart = entry.slug === "bus-driving-3d";

  const [requested, setRequested] =
    useState(autoStart);

  const [attempt, setAttempt] = useState(0);

  const [snapshot, setSnapshot] =
    useState<SessionSnapshot>(
      autoStart
        ? { ...INITIAL_SNAPSHOT, state: "initializing" }
        : INITIAL_SNAPSHOT
    );

  const [joystickVersion, setJoystickVersion] =
    useState(0);

  const focusGame = useCallback(() => {
    containerRef.current?.focus({
      preventScroll: true,
    });
  }, []);

  
    const sendAnalogInput = useCallback(
    (input: AnalogInput) => {
      const canvas =
        containerRef.current?.querySelector("canvas");

      canvas?.dispatchEvent(
        new CustomEvent(ANALOG_INPUT_EVENT, {
          detail: input,
        })
      );
    },
    []
  );

  const resetInput = useCallback(() => {
    sendAnalogInput({ x: 0, y: 0 });

    setJoystickVersion(
      (previous) => previous + 1
    );
  }, [sendAnalogInput]);

  useEffect(() => {
    if (!requested) return;

    const container = containerRef.current;

    if (!container) return;

    const controller = new AbortController();

    let active = true;

    let sdk: GameSDK | null = null;

    const unsubscribers: Array<() => void> = [];

    const update = (
      changes: Partial<SessionSnapshot>
    ) => {
      if (!active) return;

      setSnapshot((previous) => ({
        ...previous,
        ...changes,
      }));
    };

    const initialize = async () => {
      try {
        // Keep runtime managers out of the idle menu's eager imports.
        // Load both runtime chunks only when a game session is requested.
        const [{ GameSDK: RuntimeGameSDK }, { GameLoader }] =
          await Promise.all([
            import("@/core/game-sdk/GameSDK"),
            import("@/core/game-loader/GameLoader"),
          ]);

        if (!active || controller.signal.aborted) {
          return;
        }

        // Retry still clears a failed factory before reloading the game.
        if (attempt > 0) {
          GameLoader.clearCache(entry.id);
        }

        const loaded = await GameLoader.load(
          entry.id,
          {
            signal: controller.signal,
            expectedEngine: entry.engine,
          }
        );

        if (
          !active ||
          controller.signal.aborted
        ) {
          loaded.game.destroy();
          return;
        }

        // Use the existing slug-based score
        // identity to preserve previous scores.
        let session: GameSDK;
        try {
          session = new RuntimeGameSDK({
          gameId: entry.slug,
          container,
          autoPauseOnBlur:
            entry.config.autoPauseOnBlur,
          });
        } catch (error) {
          loaded.game.destroy();
          throw error;
        }

        sdk = session;
        sdkRef.current = session;

        if (menuSound.current !== null || menuMusic.current !== null) {
          session.settings.update({
            soundEnabled:
              menuSound.current ?? session.settings.current.soundEnabled,
            musicEnabled:
              menuMusic.current ?? session.settings.current.musicEnabled,
          });

          menuSound.current = null;
          menuMusic.current = null;
        }

        unsubscribers.push(
          session.events.on(
            "start",
            () => {
              recordRecentlyPlayed(
                entry.id,
                entry.slug
              );
            }
          ),

          session.events.on(
            "state-change",
            ({ current }) => {
              update({
                state: current,
                elapsedSeconds:
                  session.duration / 1000,
              });

              if (current !== "running") {
                sendAnalogInput({
                  x: 0,
                  y: 0,
                });
              }
            }
          ),

          session.events.on(
            "score-change",
            ({ current, highScore }) => {
              update({
                score: current,
                highScore,
              });
            }
          ),

          session.events.on(
            "settings-change",
            (settings) => {
              update({
                soundEnabled:
                  settings.soundEnabled,
              });
            }
          ),

          session.events.on(
            "game-over",
            (result) => {
              update({
                result,
                elapsedSeconds:
                  session.duration / 1000,
              });
            }
          ),

          session.events.on(
            "restart",
            () => {
              recordRecentlyPlayed(
                entry.id,
                entry.slug
              );

              update({
                result: null,
                elapsedSeconds: 0,
              });

              resetInput();
            }
          ),

          session.events.on(
            "error",
            (error) => {
              update({
                error: error.message,
                state: "error",
              });
            }
          )
        );

        update({
          highScore: session.score.highScore,
          soundEnabled:
            session.settings.current.soundEnabled,
        });

        await session.initialize(loaded.game);

        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        if (session.state.is("ready")) {
          session.start();
          if (entry.config.autoPauseOnBlur && document.hidden) {
            session.pause();
          } else if (session.state.is("running")) {
            focusGame();
          }
        }
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        update({
          state: "error",
          error:
            error instanceof Error
              ? error.message
              : "Unable to load the game.",
        });
      }
    };

    void initialize();

    const timer = window.setInterval(() => {
      if (sdk?.state.is("running")) {
        update({
          elapsedSeconds:
            sdk.duration / 1000,
        });
      }
    }, 200);

    return () => {
      active = false;

      controller.abort();

      window.clearInterval(timer);

      unsubscribers.forEach(
        (unsubscribe) => unsubscribe()
      );

      if (sdkRef.current === sdk) {
        sdkRef.current = null;
      }

      sdk?.destroy();
    };
  }, [
    entry,
    requested,
    attempt,
    focusGame,
    resetInput,
    sendAnalogInput,
  ]);

  const start = useCallback(() => {
    setSnapshot({
      ...INITIAL_SNAPSHOT,
      state: "initializing",
    });

    setRequested(true);
  }, []);

  const pause = useCallback(() => {
    resetInput();

    sdkRef.current?.pause();
  }, [resetInput]);

  const resume = useCallback(() => {
    resetInput();

    sdkRef.current?.resume();

    focusGame();
  }, [resetInput, focusGame]);

  const restart = useCallback(() => {
    resetInput();

    sdkRef.current?.restart();

    focusGame();
  }, [resetInput, focusGame]);

  const retry = useCallback(() => {
    resetInput();

    setSnapshot({
      ...INITIAL_SNAPSHOT,
      state: "initializing",
    });

    setRequested(true);

    setAttempt((previous) => previous + 1);
  }, [resetInput]);

  const toggleSound = useCallback(() => {
    const sdk = sdkRef.current;

    if (!sdk) {
      const currentEnabled =
        menuSound.current ?? snapshot.soundEnabled;
      const nextEnabled = !currentEnabled;

      menuSound.current = nextEnabled;
      menuMusic.current = nextEnabled;

      setSnapshot((previous) => ({
        ...previous,
        soundEnabled: nextEnabled,
      }));

      return;
    }

    const current = sdk.settings.current;
    const nextEnabled =
      !(current.soundEnabled && current.musicEnabled);

    sdk.settings.update({
      soundEnabled: nextEnabled,
      musicEnabled: nextEnabled,
    });

    focusGame();
  }, [focusGame, snapshot.soundEnabled]);

  const remainingTime =
    entry.config.durationSeconds === undefined
      ? null
      : Math.max(
          0,
          Math.ceil(
            entry.config.durationSeconds -
              snapshot.elapsedSeconds
          )
        );

  return {
    containerRef,
    snapshot: requested ? snapshot : { ...snapshot, highScore: savedHighScore },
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
  };
}
