"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  GameSDK,
  type IGame,
  type GameState,
} from "@/core/game-sdk";

class TestGame implements IGame {
  initialize(): void {}

  start(): void {}

  pause(): void {}

  resume(): void {}

  restart(): void {}

  destroy(): void {}
}

export default function SDKTestPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  const sdkRef = useRef<GameSDK | null>(null);

  const [state, setState] =
    useState<GameState>("idle");

  const [score, setScore] = useState(0);

  const [highScore, setHighScore] = useState(0);

  const [soundEnabled, setSoundEnabled] =
    useState(true);

  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    let active = true;

    const sdk = new GameSDK({
      gameId: "sdk-test-game",

      container,

      autoPauseOnBlur: true,
    });

    sdkRef.current = sdk;

    function addLog(message: string) {
      if (!active) {
        return;
      }

      setLogs((previous) =>
        [message, ...previous].slice(0, 20)
      );
    }

    setHighScore(sdk.score.highScore);

    setSoundEnabled(
      sdk.settings.current.soundEnabled
    );

    sdk.events.on("state-change", (event) => {
      if (!active) {
        return;
      }

      setState(event.current);

      addLog(
        `${event.previous} → ${event.current}`
      );
    });

    sdk.events.on("score-change", (event) => {
      if (!active) {
        return;
      }

      setScore(event.current);

      setHighScore(event.highScore);
    });

    sdk.events.on("input-down", (action) => {
      addLog(`Input down: ${action}`);
    });

    sdk.events.on("input-up", (action) => {
      addLog(`Input up: ${action}`);
    });

    sdk.events.on("game-over", (result) => {
      addLog(
        `Game Over: ${result.score} points, ` +
        `${result.duration}ms`
      );
    });

    sdk.events.on("settings-change", (settings) => {
      if (active) {
        setSoundEnabled(settings.soundEnabled);
      }
    });

    sdk.events.on("error", (error) => {
      addLog(`Error: ${error.message}`);
    });

    void sdk.initialize(new TestGame()).catch(
      (error: unknown) => {
        addLog(String(error));
      }
    );

    return () => {
      active = false;

      sdk.destroy();

      sdkRef.current = null;
    };
  }, []);

  const running = state === "running";

  const paused = state === "paused";

  const canRestart =
    running ||
    paused ||
    state === "game-over";

  function addPoints(points: number) {
    const sdk = sdkRef.current;

    if (sdk?.state.is("running")) {
      sdk.score.add(points);
    }
  }

  const buttonClass = `
    min-h-11 rounded-xl
    border border-border bg-card
    px-4 py-2 text-sm font-semibold
    transition-colors
    hover:border-primary
    disabled:cursor-not-allowed
    disabled:opacity-40
  `;

  return (
    <div className="mx-auto w-full max-w-4xl p-4 sm:p-6">
      <h1 className="text-2xl font-bold sm:text-3xl">
        Game SDK Test
      </h1>

      <p className="mt-2 text-sm text-muted">
        Temporary development page for testing
        the common game SDK.
      </p>

      <div
        ref={containerRef}
        tabIndex={0}
        aria-label="Game SDK test area"
        className="
          mt-6 min-w-0 space-y-5
          rounded-2xl border border-border
          bg-surface p-4
          focus:outline-2 focus:outline-primary
        "
      >
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">
            Game State
          </span>

          <span className="font-semibold text-violet-400">
            {state.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-card p-4">
            <p className="text-sm text-muted">
              Score
            </p>

            <p className="mt-2 text-3xl font-bold">
              {score}
            </p>
          </div>

          <div className="rounded-xl bg-card p-4">
            <p className="text-sm text-muted">
              High Score
            </p>

            <p className="mt-2 text-3xl font-bold text-success">
              {highScore}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <button
            type="button"
            disabled={state !== "ready"}
            onClick={() => {
              sdkRef.current?.start();

              containerRef.current?.focus();
            }}
            className={buttonClass}
          >
            Start
          </button>

          <button
            type="button"
            disabled={!running}
            onClick={() => sdkRef.current?.pause()}
            className={buttonClass}
          >
            Pause
          </button>

          <button
            type="button"
            disabled={!paused}
            onClick={() => {
              sdkRef.current?.resume();

              containerRef.current?.focus();
            }}
            className={buttonClass}
          >
            Resume
          </button>

          <button
            type="button"
            disabled={!canRestart}
            onClick={() => {
              sdkRef.current?.restart();

              containerRef.current?.focus();
            }}
            className={buttonClass}
          >
            Restart
          </button>

          <button
            type="button"
            disabled={!running && !paused}
            onClick={() => sdkRef.current?.gameOver()}
            className={buttonClass}
          >
            Game Over
          </button>

          <button
            type="button"
            disabled={state === "destroyed"}
            onClick={() => sdkRef.current?.destroy()}
            className={buttonClass}
          >
            Destroy
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!running}
            onClick={() => addPoints(10)}
            className={buttonClass}
          >
            +10 Score
          </button>

          <button
            type="button"
            disabled={!running}
            onClick={() => addPoints(100)}
            className={buttonClass}
          >
            +100 Score
          </button>
        </div>

        <button
          type="button"
          disabled={state === "destroyed"}
          onClick={() => {
            sdkRef.current?.settings.update({
              soundEnabled: !soundEnabled,
            });
          }}
          className={`${buttonClass} w-full`}
        >
          Sound: {soundEnabled ? "ON" : "OFF"}
        </button>

        <div className="rounded-xl bg-background p-4">
          <h2 className="font-semibold">
            Keyboard Test
          </h2>

          <p className="mt-2 text-sm text-muted">
            Start the game, click an empty area inside
            the game panel, then press W, A, S, D,
            Arrow Keys, Space or P.
          </p>
        </div>

        <div className="rounded-xl bg-background p-4">
          <h2 className="mb-3 font-semibold">
            Event Logs
          </h2>

          <div
            role="log"
            className="
              max-h-60 overflow-y-auto
              space-y-2 text-sm text-muted
            "
          >
            {logs.map((log, index) => (
              <p key={`${index}-${log}`}>
                {log}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}