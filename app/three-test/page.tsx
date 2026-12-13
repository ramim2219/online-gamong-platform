
import type { Metadata } from "next";

import ThreeGameLoader from
  "@/components/games/three/ThreeGameLoader";

export const metadata: Metadata = {
  title: "Three.js Engine Test",

  description:
    "Test the Three.js game engine with Common Game SDK integration.",

  robots: {
    index: false,
    follow: false,
  },
};

export default function ThreeTestPage() {
  return (
    <main className="
      min-h-screen bg-background
      px-3 py-6 sm:px-6
    ">
      <div className="mx-auto max-w-7xl">

        <div className="mb-5">

          <p className="text-sm font-semibold text-violet-400">
            THREE.JS ENGINE TEST
          </p>

          <h1 className="
            mt-2 text-3xl font-bold
            text-foreground
          ">
            Rolling Ball 3D
          </h1>

          <p className="mt-2 text-sm text-muted">
            Collect coins and explore
            the 3D platform.
          </p>

        </div>

        <ThreeGameLoader />

        <div className="
          mt-5 grid grid-cols-2 gap-3
          sm:grid-cols-3
        ">
          {[
            {
              label: "Game Engine",
              value: "Three.js",
            },
            {
              label: "Rendering",
              value: "WebGL",
            },
            {
              label: "Game Management",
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
            {
              label: "Game Mode",
              value: "Single Player",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="
                rounded-xl border
                border-border bg-surface p-4
              "
            >
              <p className="text-xs text-muted">
                {item.label}
              </p>

              <p className="
                mt-1 font-semibold
                text-foreground
              ">
                {item.value}
              </p>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}
