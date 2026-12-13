
import type { Metadata } from "next";

import GamePlayerLoader from "@/components/games/player/GamePlayerLoader";

export const metadata: Metadata = {
  title: "Unified Game Player Test",

  description:
    "Test the dynamic game loading system.",

  robots: {
    index: false,
    follow: false,
  },
};

export default function PlayerTestPage() {
  return (
    <main
      className={
        "mx-auto w-full max-w-6xl " +
        "space-y-6 px-4 py-6 sm:px-6"
      }
    >
      <header className="space-y-2">
        <p
          className={
            "text-sm font-semibold " +
            "text-violet-400"
          }
        >
          Development Test
        </p>

        <h1 className="text-3xl font-bold">
          Unified Game Player
        </h1>

        <p className="text-muted-foreground">
          Test dynamic loading, lifecycle,
          scoring, mobile controls and
          fullscreen support.
        </p>
      </header>

      <GamePlayerLoader
        gameId="game-004"
        title="Rolling Ball 3D"
        description={
          "Collect all eight coins within " +
          "90 seconds without falling " +
          "off the platform."
        }
      />

      <section
        className={
          "grid grid-cols-2 gap-3 " +
          "sm:grid-cols-3"
        }
      >
        {[
          {
            label: "Game",
            value: "Rolling Ball 3D",
          },
          {
            label: "Engine",
            value: "Three.js",
          },
          {
            label: "Loading",
            value: "Dynamic Import",
          },
          {
            label: "Lifecycle",
            value: "Common Game SDK",
          },
          {
            label: "Controls",
            value: "Keyboard + Touch",
          },
          {
            label: "High Score",
            value: "Local Storage",
          },
        ].map((item) => (
          <div
            key={item.label}
            className={
              "rounded-xl border " +
              "border-border bg-card p-4"
            }
          >
            <p className="text-xs text-muted-foreground">
              {item.label}
            </p>

            <p className="mt-1 font-semibold">
              {item.value}
            </p>
          </div>
        ))}
      </section>
    </main>
  );
}
